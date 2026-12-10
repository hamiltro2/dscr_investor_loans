import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jubvoulgtndbgsipyfgt.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function getSupabase() {
  if (!supabaseKey || supabaseKey === 'dummy-key-for-build-stage') return null;
  return createClient(supabaseUrl, supabaseKey);
}

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  const adminKey = req.headers.get('x-admin-key');
  const validSecrets = [
    process.env.ADMIN_API_KEY,
    process.env.CRON_SECRET,
    process.env.MARKETING_APPROVAL_SECRET,
  ].filter(Boolean) as string[];

  if (validSecrets.length === 0) return false;
  return validSecrets.some(
    (secret) => adminKey === secret || authHeader === `Bearer ${secret}`
  );
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
  }

  try {
    const channel = req.nextUrl.searchParams.get('channel');
    let query = supabase
      .from('Lead')
      .select(
        'id, name, email, phone, channel, address, city, state, zip, propertyType, loanAmountRequested, productType, status, score, notes, currentMortgageInfo, offer, createdAt, updatedAt'
      )
      .order('updatedAt', { ascending: false })
      .limit(250);

    if (channel && channel !== 'all') {
      query = query.eq('channel', channel);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ leads: data || [] });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { id, status, phone, email, note } = body;
    if (!id) {
      return NextResponse.json({ error: 'Missing lead id' }, { status: 400 });
    }

    const { data: existing } = await supabase
      .from('Lead')
      .select('notes')
      .eq('id', id)
      .maybeSingle();

    const updates: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };
    if (status) updates.status = status;
    if (typeof phone === 'string') updates.phone = phone.trim();
    if (typeof email === 'string') updates.email = email.trim();
    if (note && typeof note === 'string' && note.trim()) {
      const entry = `[Broker Note ${new Date().toISOString()}] ${note.trim()}`;
      updates.notes = existing?.notes ? `${existing.notes}\n${entry}` : entry;
    }

    const { data, error } = await supabase
      .from('Lead')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ lead: data });
  } catch (error) {
    console.error('Error updating lead:', error);
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { slug, status = 'follow_up', score = 80, phone = '', email = '', note = '' } = body;
    if (!slug) {
      return NextResponse.json({ error: 'Missing rescue slug' }, { status: 400 });
    }

    const rescuePath = path.join(process.cwd(), 'config', 'rescue-leads.json');
    const leads = JSON.parse(fs.readFileSync(rescuePath, 'utf8'));
    const lead = leads.find((l: any) => l.id === slug);
    if (!lead) {
      return NextResponse.json({ error: 'Rescue slug not found' }, { status: 404 });
    }

    const deterministicId = `rescue_${lead.id}`;
    const nowIso = new Date().toISOString();
    const match = (lead.propertyAddress || '').match(/,\s*([^,]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?/i);

    const record = {
      id: deterministicId,
      name: lead.ownerPerson,
      email: email || 'pending-contact@capitalbridgesolutions.com',
      phone: phone || '',
      channel: 'direct_mail_qr',
      productType: 'balloon_refi',
      address: lead.propertyAddress,
      city: match?.[1]?.trim() || null,
      state: match?.[2]?.toUpperCase() || 'CA',
      zip: match?.[3]?.trim() || null,
      propertyType: lead.propertyType || null,
      loanAmountRequested: lead.totalDebt || lead.firstLien?.amount || null,
      timeline: 'urgent',
      currentMortgageInfo: {
        rescueSlug: lead.id,
        apn: lead.apn,
        county: lead.county,
        ownerOccupied: Boolean(lead.ownerOccupied),
        mailingAddress: `${lead.mailingAddress || ''}${lead.mailingCityStateZip ? `, ${lead.mailingCityStateZip}` : ''}`.trim(),
        estimatedValue: lead.estimatedValue,
        protectedEquity: lead.protectedEquity,
        equityPercent: lead.equityPercent,
        ltvPercent: lead.ltvPercent,
        firstLien: lead.firstLien
          ? {
              amount: lead.firstLien.amount,
              rate: lead.firstLien.rate,
              lender: lead.firstLien.currentLender || lead.firstLien.originatedLender,
            }
          : null,
        secondLien:
          lead.secondLien?.rate > 0
            ? {
                amount: lead.secondLien.amount,
                rate: lead.secondLien.rate,
                lender: lead.secondLien.currentLender || lead.secondLien.originatedLender,
              }
            : null,
        lastAction: note || 'Logged verified Direct Mail QR lead',
        lastActivityAt: nowIso,
      },
      notes: note || `[${nowIso}] Logged verified Direct Mail QR lead`,
      score,
      status,
      consentGiven: status === 'qualified',
      consentAt: status === 'qualified' ? nowIso : null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const { data, error } = await supabase
      .from('Lead')
      .upsert([record], { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ lead: data });
  } catch (error) {
    console.error('Error seeding rescue lead:', error);
    return NextResponse.json({ error: 'Failed to save rescue lead' }, { status: 500 });
  }
}
