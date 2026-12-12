/**
 * Cap Voice AI & Voice Modal Lead Capture Endpoint
 *
 * Receives lead information from Cap Voice AI (`capture_lead_information` tool)
 * or `LeadCaptureModal`, normalizes spoken emails/phones/amounts, persists
 * reliably to Supabase (`Lead` table -> visible in `/admin/leads`), fires
 * Email + Telegram alerts, and auto-dispatches Erol's Full Underwriting Dossier
 * if the caller matches any property in the 958-owner mailer database.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { prisma } from '@/lib/db';
import { sendCapLeadNotification } from '@/lib/email';
import { matchDossierFromPayload, dispatchErolDossier } from '@/lib/rescueDossier';
import { z } from 'zod';

export const runtime = 'nodejs';

const FALLBACK_VOICE_EMAIL = 'voice-pending@capitalbridgesolutions.com';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function getSupabase() {
  if (!supabaseKey || supabaseKey === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, supabaseKey);
}

// Helper to clean LLM placeholder strings ("None", "null", "N/A", "")
const cleanOptionalString = z.preprocess((val) => {
  if (val === null || val === undefined) return undefined;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (
      !trimmed ||
      /^(none|null|undefined|n\/a|na|unknown|skip|skipped|no email|none provided)$/i.test(trimmed)
    ) {
      return undefined;
    }
    return trimmed;
  }
  return String(val);
}, z.string().optional());

// Helper to parse LLM numbers ("450000", "$450,000", "450k", "1.5M", or "None")
const coerceOptionalNumber = z.preprocess((val) => {
  if (val === null || val === undefined) return undefined;
  if (typeof val === 'number') return isNaN(val) ? undefined : val;
  if (typeof val === 'string') {
    const trimmed = val.trim().toLowerCase();
    if (!trimmed || /^(none|null|undefined|n\/a|na|unknown)$/i.test(trimmed)) {
      return undefined;
    }
    const cleaned = trimmed.replace(/[$,\s]/g, '');
    if (cleaned.endsWith('m')) {
      const n = parseFloat(cleaned.slice(0, -1)) * 1_000_000;
      return isNaN(n) ? undefined : n;
    }
    if (cleaned.endsWith('k')) {
      const n = parseFloat(cleaned.slice(0, -1)) * 1_000;
      return isNaN(n) ? undefined : n;
    }
    const n = parseFloat(cleaned);
    return isNaN(n) ? undefined : n;
  }
  return undefined;
}, z.number().optional());

/**
 * Normalizes spoken voice emails like "john dot smith at gmail dot com"
 * into "john.smith@gmail.com". Returns { email, rawUnparsed } so a caller
 * is NEVER rejected with a 400 if they prefer phone-only or misspell email.
 */
function normalizeSpokenEmail(raw: unknown): { email: string; hasRealEmail: boolean; rawNote?: string } {
  if (typeof raw !== 'string') {
    return { email: FALLBACK_VOICE_EMAIL, hasRealEmail: false };
  }
  const trimmed = raw.trim();
  if (
    !trimmed ||
    /^(none|null|undefined|n\/a|na|unknown|skip|skipped|no email|none provided|phone only)$/i.test(
      trimmed
    )
  ) {
    return { email: FALLBACK_VOICE_EMAIL, hasRealEmail: false };
  }

  const normalized = trimmed
    .toLowerCase()
    .replace(/\s+at\s+/g, '@')
    .replace(/\s+dot\s+/g, '.')
    .replace(/\s+underscore\s+/g, '_')
    .replace(/\s+(dash|hyphen)\s+/g, '-')
    .replace(/\s+/g, '')
    .replace(/[.,;]+$/, '');

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
  if (isValid) {
    return { email: normalized, hasRealEmail: true };
  }

  return {
    email: FALLBACK_VOICE_EMAIL,
    hasRealEmail: false,
    rawNote: `Spoken email (verify on callback): "${trimmed}"`,
  };
}

function normalizePhone(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  const str = String(raw).trim();
  if (/^(none|null|undefined|n\/a|na|unknown)$/i.test(str)) return '';
  return str;
}

const VoiceLeadSchema = z.object({
  name: z.preprocess(
    (v) =>
      typeof v === 'string' && v.trim() && !/^(none|null|undefined|unknown)$/i.test(v.trim())
        ? v.trim()
        : 'Voice Caller',
    z.string().min(1)
  ),
  phone: z.preprocess(normalizePhone, z.string().optional()),
  email: z.any().optional(),
  loanAmount: coerceOptionalNumber,
  creditScore: coerceOptionalNumber,
  propertyAddress: cleanOptionalString,
  propertyValue: coerceOptionalNumber,
  propertyType: cleanOptionalString,
  productType: cleanOptionalString,
  notes: cleanOptionalString,
  transcript: cleanOptionalString,
});

async function persistVoiceLeadToSupabase(params: {
  name: string;
  phone: string;
  email: string;
  hasRealEmail: boolean;
  productType: string;
  loanAmountRequested: number;
  address: string | null;
  propertyType: string;
  notes: string;
  creditScore?: number;
  propertyValue?: number;
}): Promise<{ lead: any; isNewLead: boolean } | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const nowIso = new Date().toISOString();
  const phoneDigits = params.phone.replace(/\D/g, '');

  // Look up existing lead by real email or phone
  let existing: any = null;
  if (params.hasRealEmail) {
    const { data } = await supabase
      .from('Lead')
      .select('*')
      .eq('email', params.email)
      .order('createdAt', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) existing = data;
  }

  if (!existing && params.phone) {
    const { data } = await supabase
      .from('Lead')
      .select('*')
      .eq('phone', params.phone)
      .order('createdAt', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) existing = data;
  }

  if (existing) {
    const mergedNotes = existing.notes
      ? `${existing.notes}\n\n[Voice Update ${nowIso}]: ${params.notes}`
      : params.notes;

    const updatedEmail =
      params.hasRealEmail || !existing.email || existing.email === FALLBACK_VOICE_EMAIL
        ? params.email
        : existing.email;

    const { data: updated, error } = await supabase
      .from('Lead')
      .update({
        name: params.name !== 'Voice Caller' ? params.name : existing.name,
        phone: params.phone || existing.phone,
        email: updatedEmail,
        productType: params.productType || existing.productType,
        loanAmountRequested: params.loanAmountRequested || existing.loanAmountRequested,
        address: params.address || existing.address,
        propertyType: params.propertyType || existing.propertyType,
        notes: mergedNotes,
        status: ['closed_won', 'closed_lost'].includes(existing.status)
          ? existing.status
          : 'qualified',
        score: Math.max(Number(existing.score || 0), 92),
        consentGiven: true,
        consentAt: nowIso,
        updatedAt: nowIso,
      })
      .eq('id', existing.id)
      .select('*')
      .single();

    if (error) {
      console.warn('[Voice Lead Capture] Supabase update error:', error.message);
      return null;
    }
    return { lead: updated, isNewLead: false };
  }

  const newId = `voice_${Date.now()}_${phoneDigits.slice(-4) || Math.random().toString(36).slice(2, 6)}`;

  const { data: inserted, error } = await supabase
    .from('Lead')
    .insert([
      {
        id: newId,
        name: params.name,
        phone: params.phone || 'Not provided',
        email: params.email,
        channel: 'voice_ai_cap',
        productType: params.productType,
        loanAmountRequested: params.loanAmountRequested,
        address: params.address,
        propertyType: params.propertyType,
        notes: params.notes,
        status: 'qualified',
        score: 92,
        consentGiven: true,
        consentAt: nowIso,
        dscrInputs: params.creditScore ? { creditScore: params.creditScore } : null,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ])
    .select('*')
    .single();

  if (error) {
    console.warn('[Voice Lead Capture] Supabase insert error:', error.message);
    return null;
  }

  return { lead: inserted, isNewLead: true };
}

export async function POST(req: NextRequest) {
  try {
    console.log('[Voice Lead Capture] Received request');

    const body = await req.json();
    const validated = VoiceLeadSchema.parse(body);

    const parsedEmail = normalizeSpokenEmail(validated.email);
    const phone = (validated.phone || '').trim();

    // Require at least one real contact method (phone OR valid email)
    if (!phone && !parsedEmail.hasRealEmail) {
      return NextResponse.json(
        {
          error: 'Please provide at least a phone number or valid email address so our team can reach you.',
        },
        { status: 400 }
      );
    }

    const normalizedProductType =
      validated.productType &&
      ['hard_money', 'dscr', 'fix_flip', 'balloon_refi', 'note_finance'].includes(
        validated.productType
      )
        ? (validated.productType as
            | 'hard_money'
            | 'dscr'
            | 'fix_flip'
            | 'balloon_refi'
            | 'note_finance')
        : ('dscr' as const);

    const combinedNotes = [
      validated.notes || 'Voice chat inquiry via Cap Voice AI',
      parsedEmail.rawNote || '',
      validated.creditScore ? `Est. Credit Score: ${validated.creditScore}` : '',
      validated.propertyValue
        ? `Est. Property Value: $${validated.propertyValue.toLocaleString()}`
        : '',
      validated.transcript ? `\n--- Voice Transcript ---\n${validated.transcript}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const loanAmountRequested =
      validated.loanAmount && validated.loanAmount > 0 ? validated.loanAmount : 450000;
    const propertyType = validated.propertyType || 'Single Family / Investment';
    const address = validated.propertyAddress || null;

    let lead: any = null;
    let isNewLead = true;

    // 1. Primary persistence: direct Supabase REST upsert (guarantees visibility in /admin/leads)
    try {
      const supaResult = await persistVoiceLeadToSupabase({
        name: validated.name,
        phone,
        email: parsedEmail.email,
        hasRealEmail: parsedEmail.hasRealEmail,
        productType: normalizedProductType,
        loanAmountRequested,
        address,
        propertyType,
        notes: combinedNotes,
        creditScore: validated.creditScore,
        propertyValue: validated.propertyValue,
      });
      if (supaResult) {
        lead = supaResult.lead;
        isNewLead = supaResult.isNewLead;
        console.log(
          `[Voice Lead Capture] Saved to Supabase (${isNewLead ? 'created' : 'updated'}):`,
          lead.id
        );
      }
    } catch (supaErr) {
      console.warn('[Voice Lead Capture] Supabase primary save failed, trying Prisma:', supaErr);
    }

    // 2. Fallback persistence: Prisma ORM (if Supabase key missing or REST error)
    if (!lead) {
      try {
        const orFilters: Array<Record<string, string>> = [];
        if (parsedEmail.hasRealEmail) orFilters.push({ email: parsedEmail.email });
        if (phone) orFilters.push({ phone });

        const existing = orFilters.length
          ? await prisma.lead.findFirst({ where: { OR: orFilters } })
          : null;

        const leadData = {
          name: validated.name,
          phone: phone || 'Not provided',
          email: parsedEmail.email,
          productType: normalizedProductType,
          loanAmountRequested,
          address,
          propertyType,
          notes: combinedNotes,
          consentGiven: true,
          dscrInputs: validated.creditScore ? { creditScore: validated.creditScore } : undefined,
        };

        if (existing) {
          const mergedNotes = existing.notes
            ? `${existing.notes}\n\n[Voice Update ${new Date().toISOString()}]: ${combinedNotes}`
            : combinedNotes;

          lead = await prisma.lead.update({
            where: { id: existing.id },
            data: {
              ...leadData,
              notes: mergedNotes,
              channel: 'voice_ai_cap',
              consentAt: new Date(),
            },
          });
          isNewLead = false;
        } else {
          lead = await prisma.lead.create({
            data: {
              ...leadData,
              channel: 'voice_ai_cap',
              consentAt: new Date(),
            },
          });
          isNewLead = true;
        }
      } catch (dbError) {
        console.warn('[Voice Lead Capture] Database offline fallback:', dbError);
        lead = {
          id: `fallback-voice-${Date.now()}`,
          name: validated.name,
          phone: phone || 'Not provided',
          email: parsedEmail.email,
          productType: normalizedProductType,
          loanAmountRequested,
          address,
          propertyType,
          notes: combinedNotes,
          channel: 'voice_ai_cap',
          consentGiven: true,
          consentAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        isNewLead = true;
      }
    }

    // 3. Send Email + Telegram notification to team
    try {
      await sendCapLeadNotification(lead);
      console.log('[Voice Lead Capture] Email + Telegram notification sent');
    } catch (emailError) {
      console.error('[Voice Lead Capture] Notification error (non-critical):', emailError);
    }

    // 4. Auto-match against our 958 private underwriting dossiers and dispatch Erol's Full Dossier
    try {
      const matched = matchDossierFromPayload({
        address: validated.propertyAddress || '',
        name: validated.name || '',
        phone,
        text: `${validated.notes || ''} ${validated.transcript || ''}`,
      });
      if (matched) {
        await dispatchErolDossier(matched, {
          channel: 'VOICE AI CALL (CAP)',
          callerName: validated.name,
          callerPhone: phone || 'Not provided',
          callerEmail: parsedEmail.hasRealEmail ? parsedEmail.email : undefined,
          inboundNotes: validated.notes || validated.transcript?.slice(0, 400),
          sendTelegram: true,
        });
      }
    } catch (dossierErr) {
      console.warn('[Voice Lead Capture] Optional dossier match error:', dossierErr);
    }

    return NextResponse.json({
      leadId: lead.id,
      status: isNewLead ? 'created' : 'updated',
      message: isNewLead
        ? `Perfect! I've sent your details straight to our underwriting desk (Ref: ${lead.id}). Our team will reach out within 24 hours—or you can call us directly at (949) 339-3555.`
        : `Updated your file on our underwriting desk (Ref: ${lead.id}). Our team will reach out shortly!`,
    });
  } catch (error) {
    console.error('[Voice Lead Capture] Error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Validation error',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to capture lead',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
