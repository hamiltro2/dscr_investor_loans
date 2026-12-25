import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';

export interface PrivateLienDetail {
  amount: number;
  rate: number;
  rateType: string;
  loanType: string;
  termYears: number | null;
  lender: string;
  lenderType: string;
  recordedDate: string | null;
  maturityDate: string | null;
  docNumber: string | null;
}

export interface PrivateRescueDossier {
  slug: string;
  county: string;
  apn: string;
  recordedOwners: string;
  formattedOwner: string;
  ownerOccupied: boolean;
  propertyAddress: string;
  mailingAddress: string;
  propertyType: string;
  beds: number | null;
  baths: number | null;
  sqFt: number | null;
  lotSqFt: number | null;
  yearBuilt: number | null;
  purchaseDate: string | null;
  purchasePrice: number | null;
  estimatedValue: number;
  totalDebt: number;
  protectedEquity: number;
  equityPercent: number;
  ltvPercent: number;
  annualTaxes: number;
  taxesDelinquent: boolean;
  delinquentTaxYear: string | null;
  foreclosureType: string;
  filingPhone: string | null;
  firstLien: PrivateLienDetail | null;
  secondLien: PrivateLienDetail | null;
}

export interface DossierAlert {
  severity: 'critical' | 'opportunity';
  title: string;
  detail: string;
}

let cachedDossiers: PrivateRescueDossier[] | null = null;

export function getPrivateDossiers(): PrivateRescueDossier[] {
  if (cachedDossiers && process.env.NODE_ENV === 'production') {
    return cachedDossiers;
  }
  const p = path.join(process.cwd(), 'config', 'rescue-dossiers-private.json');
  if (!fs.existsSync(p)) return [];
  try {
    cachedDossiers = JSON.parse(fs.readFileSync(p, 'utf8'));
    return cachedDossiers || [];
  } catch {
    return [];
  }
}

export function findDossierBySlug(slug: string): PrivateRescueDossier | null {
  if (!slug) return null;
  const norm = slug.trim().toLowerCase();
  return getPrivateDossiers().find((d) => d.slug.toLowerCase() === norm) || null;
}

function normalizeDigits(v: string): string {
  return String(v || '').replace(/\D/g, '');
}

/**
 * Fuzzy search across all 958 dossiers by street number/name, APN, owner name, phone, or slug.
 * Designed for live phone calls, inbound SMS bodies, voice transcripts, and webform submissions.
 */
export function searchDossiers(query: string, limit = 8): PrivateRescueDossier[] {
  const q = String(query || '').trim();
  if (!q || q.length < 2) return [];
  const lower = q.toLowerCase();
  const qDigits = normalizeDigits(q);
  const tokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const scored: { dossier: PrivateRescueDossier; score: number }[] = [];

  for (const d of getPrivateDossiers()) {
    let score = 0;
    const addrLower = d.propertyAddress.toLowerCase();
    const mailLower = d.mailingAddress.toLowerCase();
    const ownerLower = `${d.recordedOwners} ${d.formattedOwner}`.toLowerCase();
    const apnDigits = normalizeDigits(d.apn);
    const phoneDigits = normalizeDigits(d.filingPhone || '');

    if (d.slug.toLowerCase() === lower) score += 120;
    if (qDigits.length >= 6 && apnDigits && apnDigits === qDigits) score += 110;
    if (qDigits.length >= 10 && phoneDigits && phoneDigits.endsWith(qDigits.slice(-10))) score += 105;

    if (addrLower.includes(lower) || mailLower.includes(lower)) score += 90;
    if (ownerLower.includes(lower)) score += 80;

    // Also handle free-form text (like an SMS body or webform message containing "14113 Reis St")
    const streetPart = addrLower.split(',')[0]?.trim() || '';
    if (streetPart.length >= 6 && lower.includes(streetPart)) {
      score += 100;
    } else if (tokens.length >= 2) {
      const haystack = `${addrLower} ${mailLower} ${ownerLower} ${d.apn.toLowerCase()} ${d.slug.toLowerCase()}`;
      let hits = 0;
      let hasStreetNumberMatch = false;
      const streetNum = streetPart.split(' ')[0];
      for (const tok of tokens) {
        if (haystack.includes(tok)) {
          hits++;
          if (streetNum && tok === streetNum) hasStreetNumberMatch = true;
        }
      }
      if (hits === tokens.length) {
        score += hasStreetNumberMatch ? 75 : 55;
      } else if (hasStreetNumberMatch && hits >= 2) {
        score += 65;
      }
    }

    if (score > 0) {
      scored.push({ dossier: d, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.dossier);
}

/**
 * Matches the strongest single property dossier from any free-form lead payload
 * (e.g., webform fields, voice transcript, or inbound SMS text).
 */
export function matchDossierFromPayload(input: {
  slug?: string;
  address?: string;
  name?: string;
  phone?: string;
  text?: string;
}): PrivateRescueDossier | null {
  if (input.slug) {
    const exact = findDossierBySlug(input.slug);
    if (exact) return exact;
  }

  if (input.address) {
    const addrHits = searchDossiers(input.address, 1);
    if (addrHits.length > 0) return addrHits[0];
  }

  if (input.text) {
    // Check if an explicit /rescue/<slug> URL is in the text
    const slugMatch = input.text.match(/\/rescue\/([a-z0-9-]+)/i);
    if (slugMatch?.[1]) {
      const bySlug = findDossierBySlug(slugMatch[1]);
      if (bySlug) return bySlug;
    }
    // Check APN pattern (e.g., 8156-022-009)
    const apnMatch = input.text.match(/\b\d{3,4}-\d{3}-\d{2,3}\b/);
    if (apnMatch) {
      const byApn = searchDossiers(apnMatch[0], 1);
      if (byApn.length > 0) return byApn[0];
    }
    // Check street number + street word in free-form text
    const textHits = searchDossiers(input.text, 1);
    if (textHits.length > 0) return textHits[0];
  }

  if (input.phone && normalizeDigits(input.phone).length >= 10) {
    const phoneHits = searchDossiers(input.phone, 1);
    if (phoneHits.length > 0) return phoneHits[0];
  }

  if (input.name && input.name.trim().split(/\s+/).length >= 2) {
    const nameHits = searchDossiers(input.name, 1);
    if (nameHits.length > 0) return nameHits[0];
  }

  return null;
}

const HEA_REGEX =
  /\b(unlock|hometap|point\s+digital|point\s+titling|unison|splitero|noah|easyknock|balance\s+homes|nada|quantmre|aspire\s+hea)\b/i;

const PRIVATE_PARTY_REGEX =
  /\b(private\s+party|private\s+lender|trust|hard\s+money|capital\s+fund|investments|holdings|partners\s+lp|equity\s+fund)\b/i;

export function analyzeDossierAlerts(d: PrivateRescueDossier): DossierAlert[] {
  const alerts: DossierAlert[] = [];

  const lien2Lender = `${d.secondLien?.lender || ''} ${d.secondLien?.lenderType || ''}`;
  const lien1Lender = `${d.firstLien?.lender || ''} ${d.firstLien?.lenderType || ''}`;

  // 1. HEA / Shared Appreciation Detection (Unlock, Hometap, Point, Unison, Splitero)
  if (d.secondLien && HEA_REGEX.test(lien2Lender)) {
    alerts.push({
      severity: 'critical',
      title: `2nd Lien HEA / Shared-Appreciation Contract (${d.secondLien.lender})`,
      detail: `Heads-Up for Erol: ${d.secondLien.lender} is a Home Equity Agreement (shared-appreciation contract), NOT a traditional amortized loan. Request their exact payoff/buyout quote early (it includes appreciation share, not just the $${d.secondLien.amount.toLocaleString()} face amount). Curing the 1st default or buying out the HEA stops further appreciation loss.`,
    });
  } else if (d.firstLien && HEA_REGEX.test(lien1Lender)) {
    alerts.push({
      severity: 'critical',
      title: `1st Lien Shared-Appreciation Contract (${d.firstLien.lender})`,
      detail: `Request the exact HEA buyout statement early — payoff will reflect current appraised value share, not just face value.`,
    });
  }

  // 2. Private-Party / Hard-Money 1st Lien Detection (balloon/maturity cure)
  if (d.firstLien && PRIVATE_PARTY_REGEX.test(lien1Lender)) {
    alerts.push({
      severity: 'critical',
      title: `Private-Party / Bridge 1st Lien (${d.firstLien.lender || 'Private Lender'})`,
      detail: `1st mortgage ($${d.firstLien.amount.toLocaleString()} @ ${d.firstLien.rate}%, recorded ${d.firstLien.recordedDate || 'N/A'}) appears to be a private-party or bridge note — high probability of balloon maturity or default pressure. Strong candidate for 30-Year Fixed Full Debt Consolidation.`,
    });
  }

  // 3. Delinquent Property Taxes Alert
  if (d.taxesDelinquent) {
    alerts.push({
      severity: 'critical',
      title: `Delinquent Property Taxes${d.delinquentTaxYear ? ` (Since ${d.delinquentTaxYear})` : ''}`,
      detail: `Annual taxes are $${d.annualTaxes.toLocaleString()}/yr and flagged delinquent${d.delinquentTaxYear ? ` since ${d.delinquentTaxYear}` : ''}. Verify county redemption payoff & whether lender tax-escrow advances triggered the NOD — include tax cure in loan proceeds.`,
    });
  }

  // 4. Aging HELOC (10+ years old)
  if (d.secondLien && /heloc/i.test(`${d.secondLien.loanType} ${d.secondLien.rateType}`)) {
    const recYear = d.secondLien.recordedDate ? parseInt(d.secondLien.recordedDate.split('/').pop() || '0', 10) : 0;
    if (recYear > 1990 && recYear <= 2016) {
      alerts.push({
        severity: 'critical',
        title: `Aging ${recYear} HELOC (${d.secondLien.lender || '2nd Lien'})`,
        detail: `This $${d.secondLien.amount.toLocaleString()} HELOC from ${recYear} is likely past its draw period or facing repayment/balloon shock — prime target for standalone 2nd takeout or full consolidation.`,
      });
    }
  }

  // 5. Low-Rate 1st Mortgage Protection Opportunity
  if (d.firstLien && d.firstLien.rate > 0 && d.firstLien.rate < 5.0) {
    alerts.push({
      severity: 'opportunity',
      title: `Protect Irreplaceable ${d.firstLien.rate}% 1st Mortgage`,
      detail: `Keep their existing $${d.firstLien.amount.toLocaleString()} 1st mortgage (${d.firstLien.rate}%) intact if possible using a surgical standalone 2nd-position cure to stop the default while preserving thousands/yr in rate savings.`,
    });
  }

  // 6. Super-Low LTV / Long-Term Prop 13 Goldmine
  if (d.ltvPercent <= 35) {
    alerts.push({
      severity: 'opportunity',
      title: `Ultra-Low ${d.ltvPercent}% LTV Equity Cushion (~$${Math.round(d.protectedEquity / 1000).toLocaleString()}K Equity)`,
      detail: `Massive protective equity cushion${d.purchaseDate ? ` (purchased ${d.purchaseDate})` : ''} — effortless reinstatement, 2nd-lien cure, or cash-out refinance with ample room for a 12-month payment reserve.`,
    });
  }

  return alerts;
}

export function formatDossierPlainText(
  d: PrivateRescueDossier,
  context?: {
    channel?: string;
    callerName?: string;
    callerPhone?: string;
    callerEmail?: string;
    selectedOption?: string;
    reserveActive?: boolean;
    inboundNotes?: string;
  }
): string {
  const alerts = analyzeDossierAlerts(d);
  const propSpecs = [
    d.beds || d.baths ? `${d.beds ?? '?'} Bed / ${d.baths ?? '?'} Bath` : null,
    d.sqFt ? `${d.sqFt.toLocaleString()} sq ft` : null,
    d.propertyType,
    d.yearBuilt ? `built ${d.yearBuilt}` : null,
    d.lotSqFt ? `${d.lotSqFt.toLocaleString()} sq ft lot` : null,
  ]
    .filter(Boolean)
    .join(', ');

  const purchaseStr =
    d.purchaseDate && d.purchasePrice
      ? `, purchased ${d.purchaseDate} for $${d.purchasePrice.toLocaleString()}`
      : d.purchaseDate
      ? `, owned since ${d.purchaseDate}`
      : '';

  const occLabel = d.ownerOccupied ? 'Owner-Occupied' : 'Non-Owner / Investor';
  const taxLine = d.taxesDelinquent
    ? `DELINQUENT${d.delinquentTaxYear ? ` since ${d.delinquentTaxYear}` : ''} ($${d.annualTaxes.toLocaleString()}/yr)`
    : `Paid Current ($${d.annualTaxes.toLocaleString()}/yr, Delinquent Taxes: No)`;

  const firstLienLine = d.firstLien
    ? `$${d.firstLien.amount.toLocaleString()} ${d.firstLien.loanType || ''} ${d.firstLien.termYears ? `${d.firstLien.termYears}-Yr ` : ''}${d.firstLien.rateType} @ ${d.firstLien.rate}% — ${d.firstLien.lender || 'Recorded Lender'}${d.firstLien.lenderType ? ` (${d.firstLien.lenderType})` : ''}${d.firstLien.recordedDate ? `, recorded ${d.firstLien.recordedDate}` : ''}${d.firstLien.maturityDate ? `, matures ${d.firstLien.maturityDate}` : ''}${d.firstLien.docNumber ? ` (Doc ${d.firstLien.docNumber})` : ''}`
    : 'No 1st Mortgage Recorded';

  const secondLienLine = d.secondLien
    ? `$${d.secondLien.amount.toLocaleString()} ${d.secondLien.loanType || ''} ${d.secondLien.rateType}${d.secondLien.rate ? ` @ ${d.secondLien.rate}%` : ''} — ${d.secondLien.lender || 'Recorded 2nd Lender'}${d.secondLien.lenderType ? ` (${d.secondLien.lenderType})` : ''}${d.secondLien.recordedDate ? `, recorded ${d.secondLien.recordedDate}` : ''}${d.secondLien.docNumber ? ` (Doc ${d.secondLien.docNumber})` : ''}`
    : 'None Recorded';

  const lines: string[] = [];

  if (context?.channel) {
    lines.push(`INBOUND TRIGGER: ${context.channel}`);
    if (context.callerName) lines.push(`Contact Name: ${context.callerName}`);
    if (context.callerPhone) lines.push(`Phone: ${context.callerPhone}`);
    if (context.callerEmail) lines.push(`Email: ${context.callerEmail}`);
    if (context.selectedOption) {
      lines.push(
        `Selected Option: ${context.selectedOption}${context.reserveActive ? ' (12-Month $0 Reserve ENABLED)' : ''}`
      );
    }
    if (context.inboundNotes) lines.push(`Caller / Form Notes: ${context.inboundNotes}`);
    lines.push('');
  }

  lines.push(`${d.propertyAddress} — Full Underwriting Dossier`);
  lines.push('');
  lines.push(`Recorded Owners: ${d.recordedOwners} (${occLabel}, APN ${d.apn})`);
  if (d.mailingAddress && d.mailingAddress.toLowerCase() !== d.propertyAddress.toLowerCase()) {
    lines.push(`Mailing Address: ${d.mailingAddress}`);
  }
  lines.push(`Property: ${propSpecs}${purchaseStr}`);
  lines.push(
    `Estimated Value: ~$${d.estimatedValue.toLocaleString()} | Recorded Liens: $${d.totalDebt.toLocaleString()} (${d.ltvPercent}% LTV | ~$${d.protectedEquity.toLocaleString()} / ${d.equityPercent}% protected equity)`
  );
  lines.push(`Property Taxes: ${taxLine}`);
  lines.push(`1st Mortgage: ${firstLienLine}`);
  lines.push(`2nd Lien: ${secondLienLine}`);

  if (alerts.length > 0) {
    lines.push('');
    lines.push('UNDERWRITING HEADS-UP FOR EROL:');
    for (const a of alerts) {
      lines.push(`${a.severity === 'critical' ? '[CRITICAL]' : '[OPPORTUNITY]'} ${a.title}: ${a.detail}`);
    }
  }

  lines.push('');
  lines.push(`Private Deal Page (Silent Preview): https://www.capitalbridgesolutions.com/rescue/${d.slug}?partner=1`);

  return lines.join('\n');
}

export function formatDossierHtml(
  d: PrivateRescueDossier,
  context?: {
    channel?: string;
    callerName?: string;
    callerPhone?: string;
    callerEmail?: string;
    selectedOption?: string;
    reserveActive?: boolean;
    inboundNotes?: string;
  }
): string {
  const alerts = analyzeDossierAlerts(d);
  const occLabel = d.ownerOccupied ? 'Owner-Occupied' : 'Non-Owner / Investor';
  const taxBadge = d.taxesDelinquent
    ? `<span style="color:#b91c1c;font-weight:700;">DELINQUENT${d.delinquentTaxYear ? ` since ${d.delinquentTaxYear}` : ''} ($${d.annualTaxes.toLocaleString()}/yr)</span>`
    : `<span style="color:#047857;font-weight:700;">Paid Current</span> ($${d.annualTaxes.toLocaleString()}/yr, Delinquent: No)`;

  const firstLienHtml = d.firstLien
    ? `<strong>$${d.firstLien.amount.toLocaleString()}</strong> ${d.firstLien.loanType || ''} ${d.firstLien.termYears ? `${d.firstLien.termYears}-Yr ` : ''}${d.firstLien.rateType} @ <strong>${d.firstLien.rate}%</strong> — <strong>${d.firstLien.lender || 'Recorded Lender'}</strong>${d.firstLien.lenderType ? ` (${d.firstLien.lenderType})` : ''}${d.firstLien.recordedDate ? `, recorded ${d.firstLien.recordedDate}` : ''}${d.firstLien.maturityDate ? `, matures ${d.firstLien.maturityDate}` : ''}${d.firstLien.docNumber ? ` (Doc ${d.firstLien.docNumber})` : ''}`
    : 'No 1st Mortgage Recorded';

  const secondLienHtml = d.secondLien
    ? `<strong>$${d.secondLien.amount.toLocaleString()}</strong> ${d.secondLien.loanType || ''} ${d.secondLien.rateType}${d.secondLien.rate ? ` @ <strong>${d.secondLien.rate}%</strong>` : ''} — <strong>${d.secondLien.lender || 'Recorded 2nd Lender'}</strong>${d.secondLien.lenderType ? ` (${d.secondLien.lenderType})` : ''}${d.secondLien.recordedDate ? `, recorded ${d.secondLien.recordedDate}` : ''}${d.secondLien.docNumber ? ` (Doc ${d.secondLien.docNumber})` : ''}`
    : 'None Recorded';

  const alertsHtml =
    alerts.length > 0
      ? `
      <div style="margin-top:18px;">
        ${alerts
          .map(
            (a) => `
          <div style="padding:14px 16px;border-radius:10px;margin-bottom:10px;border-left:4px solid ${
            a.severity === 'critical' ? '#dc2626' : '#059669'
          };background:${a.severity === 'critical' ? '#fef2f2' : '#ecfdf5'};">
            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:${
              a.severity === 'critical' ? '#991b1b' : '#065f46'
            };margin-bottom:4px;">
              ${a.severity === 'critical' ? 'CRITICAL UNDERWRITING ALERT' : 'STRUCTURING OPPORTUNITY'}: ${a.title}
            </div>
            <div style="font-size:14px;color:#1e293b;line-height:1.5;">${a.detail}</div>
          </div>`
          )
          .join('')}
      </div>`
      : '';

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;color:#0f172a;">
      <div style="background:#060B16;color:#ffffff;padding:22px 26px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#38bdf8;margin-bottom:6px;">
          ${context?.channel || 'LIVE LEAD UNDERWRITING DOSSIER'} • CAPITAL BRIDGE SOLUTIONS
        </div>
        <h1 style="margin:0;font-size:22px;font-weight:800;line-height:1.25;">${d.propertyAddress}</h1>
        <div style="margin-top:6px;font-size:13px;color:#cbd5e1;">
          Recorded Owners: <strong style="color:#ffffff;">${d.recordedOwners}</strong> • ${occLabel} • APN ${d.apn}
        </div>
      </div>

      <div style="padding:24px 26px;">
        ${
          context?.callerPhone || context?.callerEmail || context?.selectedOption || context?.inboundNotes
            ? `
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:14px 16px;margin-bottom:18px;">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#1d4ed8;margin-bottom:6px;">Inbound Contact Details</div>
            ${context.callerName ? `<div style="font-size:14px;margin-bottom:3px;"><strong>Contact:</strong> ${context.callerName}</div>` : ''}
            ${context.callerPhone ? `<div style="font-size:14px;margin-bottom:3px;"><strong>Phone:</strong> <a href="tel:${context.callerPhone}" style="color:#1d4ed8;font-weight:700;">${context.callerPhone}</a></div>` : ''}
            ${context.callerEmail ? `<div style="font-size:14px;margin-bottom:3px;"><strong>Email:</strong> <a href="mailto:${context.callerEmail}" style="color:#1d4ed8;">${context.callerEmail}</a></div>` : ''}
            ${context.selectedOption ? `<div style="font-size:14px;margin-bottom:3px;"><strong>Selected Option:</strong> ${context.selectedOption}${context.reserveActive ? ' + 12-Month $0 Reserve' : ''}</div>` : ''}
            ${context.inboundNotes ? `<div style="font-size:13px;color:#334155;margin-top:6px;"><strong>Notes:</strong> ${context.inboundNotes}</div>` : ''}
          </div>`
            : ''
        }

        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:600;width:160px;">Property Specs</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">
              ${d.beds ?? '?'} Bed / ${d.baths ?? '?'} Bath${d.sqFt ? ` • ${d.sqFt.toLocaleString()} sq ft` : ''} • ${d.propertyType}${d.yearBuilt ? ` (Built ${d.yearBuilt})` : ''}${d.purchaseDate ? `<br/><span style="color:#475569;font-size:13px;">Purchased ${d.purchaseDate}${d.purchasePrice ? ` for $${d.purchasePrice.toLocaleString()}` : ''}</span>` : ''}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:600;">Valuation &amp; Equity</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">
              Est. Value: <strong>~$${d.estimatedValue.toLocaleString()}</strong> | Liens: <strong>$${d.totalDebt.toLocaleString()}</strong><br/>
              <span style="color:#047857;font-weight:800;">Protected Equity: ~$${d.protectedEquity.toLocaleString()} (${d.equityPercent}%)</span> • <strong>${d.ltvPercent}% LTV</strong>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:600;">Property Taxes</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${taxBadge}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:600;">1st Mortgage</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${firstLienHtml}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:600;">2nd Lien</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${secondLienHtml}</td>
          </tr>
          ${
            d.mailingAddress && d.mailingAddress.toLowerCase() !== d.propertyAddress.toLowerCase()
              ? `<tr>
                  <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:600;">Mailing Address</td>
                  <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${d.mailingAddress}</td>
                </tr>`
              : ''
          }
        </table>

        ${alertsHtml}

        <div style="margin-top:22px;text-align:center;">
          <a href="https://www.capitalbridgesolutions.com/rescue/${d.slug}?partner=1" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:14px;">
            Open Private Deal (Silent Preview) →
          </a>
        </div>
      </div>
    </div>
  `;
}

/**
 * Automatically delivers the Full Underwriting Dossier to Erol via Email (SMTP_TO / EROL_DOSSIER_EMAIL)
 * and optionally Telegram (for Voice / SMS / Cold-Call triggers).
 */
export async function dispatchErolDossier(
  dossier: PrivateRescueDossier,
  context: {
    channel: string;
    callerName?: string;
    callerPhone?: string;
    callerEmail?: string;
    selectedOption?: string;
    reserveActive?: boolean;
    inboundNotes?: string;
    sendTelegram?: boolean;
  }
): Promise<{ emailed: boolean; telegrammed: boolean }> {
  let emailed = false;
  let telegrammed = false;

  const recipientsRaw = [
    process.env.EROL_DOSSIER_EMAIL || '',
    process.env.SMTP_TO || '',
  ]
    .join(',')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const recipients = Array.from(new Set(recipientsRaw));

  if (recipients.length > 0 && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
        tls: { rejectUnauthorized: false },
      });

      const alerts = analyzeDossierAlerts(dossier);
      const hasCritical = alerts.some((a) => a.severity === 'critical');
      const subject = `${hasCritical ? '🚨' : '📋'} Erol Dossier (${context.channel}): ${dossier.propertyAddress} — $${Math.round(
        dossier.protectedEquity / 1000
      )}K Equity`;

      await transporter.sendMail({
        from: `Capital Bridge Underwriting Desk <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: recipients,
        subject,
        text: formatDossierPlainText(dossier, context),
        html: formatDossierHtml(dossier, context),
      });
      emailed = true;
    } catch (err) {
      console.error('[ErolDossier] Email error:', err);
    }
  }

  if (context.sendTelegram) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (botToken && chatId) {
      try {
        const plain = formatDossierPlainText(dossier, context);
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: `📋 ━━━ EQUITY RESCUE • UNDERWRITING DOSSIER ━━━\n\n${plain}`,
            disable_web_page_preview: true,
          }),
        });
        telegrammed = true;
      } catch (err) {
        console.error('[ErolDossier] Telegram error:', err);
      }
    }
  }

  return { emailed, telegrammed };
}
