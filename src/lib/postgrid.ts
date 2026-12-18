import fs from 'fs';
import path from 'path';

export interface PostGridAddress {
  firstName?: string;
  lastName?: string;
  companyName?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  provinceOrState: string;
  postalOrZip: string;
  countryCode: string;
}

export interface PostGridSendResult {
  ok: boolean;
  mode: 'test' | 'live';
  letterId?: string;
  status?: string;
  pdfUrl?: string;
  expectedDeliveryDate?: string;
  error?: string;
}

export function getPostGridConfig() {
  const apiKey = (process.env.POSTGRID_API_KEY || '').trim();
  const mode: 'test' | 'live' = apiKey.startsWith('live_') ? 'live' : 'test';
  const autoSendEnabled =
    mode === 'test' || String(process.env.POSTGRID_AUTO_SEND || '').toLowerCase() === 'true';

  const returnAddress: PostGridAddress = {
    firstName: 'Erol',
    lastName: 'Senel',
    companyName: 'Capital Bridge Solutions',
    addressLine1: (process.env.CBS_MAIL_RETURN_ADDRESS1 || '1069 Bent Dr').trim(),
    city: (process.env.CBS_MAIL_RETURN_CITY || 'Campbell').trim(),
    provinceOrState: (process.env.CBS_MAIL_RETURN_STATE || 'CA').trim(),
    postalOrZip: (process.env.CBS_MAIL_RETURN_ZIP || '95008').trim(),
    countryCode: 'US',
  };

  return {
    apiKey,
    configured: Boolean(apiKey),
    mode,
    autoSendEnabled,
    returnAddress,
  };
}

export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const clean = (fullName || '')
    .replace(/\s*&.*$/, '')
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/,/g, ' ')
    .trim();
  if (!clean) return { firstName: 'Homeowner', lastName: '' };
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' ').slice(0, 40),
  };
}

export function parseUsAddress(fullAddress: string): Omit<PostGridAddress, 'firstName' | 'lastName' | 'companyName'> | null {
  if (!fullAddress) return null;
  const cleaned = fullAddress.replace(/\s+/g, ' ').trim();

  // Pattern: "14113 Reis St, Whittier, CA 90604"
  const m = cleaned.match(/^(.+?),\s*([^,]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?$/i);
  if (m) {
    return {
      addressLine1: m[1].trim(),
      city: m[2].trim(),
      provinceOrState: m[3].toUpperCase(),
      postalOrZip: (m[4] || '').trim(),
      countryCode: 'US',
    };
  }

  return null;
}

let cachedRescueLeads: any[] | null = null;

function getRescueLeadsDataset(): any[] {
  if (cachedRescueLeads && process.env.NODE_ENV === 'production') {
    return cachedRescueLeads;
  }
  const filePath = path.join(process.cwd(), 'config', 'rescue-leads.json');
  if (!fs.existsSync(filePath)) return [];
  try {
    cachedRescueLeads = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return cachedRescueLeads || [];
  } catch {
    return [];
  }
}

/**
 * Resolves the homeowner's true verified mailing address from `config/rescue-leads.json`
 * (crucial for non-owner investors whose mailing address differs from property address),
 * falling back cleanly to parsing the CRM lead's `address` field.
 */
export function resolveMailingTarget(params: {
  rescueSlug?: string;
  leadId?: string;
  fallbackName?: string;
  fallbackAddress?: string;
}): {
  recipientName: string;
  firstName: string;
  propertyShort: string;
  propertyAddress: string;
  mailingAddress: PostGridAddress | null;
  rescueSlug: string;
  protectedEquity?: number;
  equityPercent?: number;
  firstLienRate?: number;
} {
  const slugCandidate =
    params.rescueSlug ||
    (params.leadId?.startsWith('rescue_') ? params.leadId.replace(/^rescue_/, '') : '');

  const dataset = getRescueLeadsDataset();
  const matched = slugCandidate
    ? dataset.find((item) => item.id === slugCandidate)
    : undefined;

  const recipientName = (matched?.ownerPerson || params.fallbackName || 'Homeowner').trim();
  const { firstName, lastName } = splitFullName(recipientName);

  const propertyAddress = (matched?.propertyAddress || params.fallbackAddress || '').trim();
  const propertyShort = (
    matched?.propertyShort ||
    propertyAddress.split(',')[0] ||
    'your California property'
  ).trim();

  let mailingAddress: PostGridAddress | null = null;

  if (matched?.mailingAddress && matched?.mailingCityStateZip) {
    const parsed = parseUsAddress(`${matched.mailingAddress}, ${matched.mailingCityStateZip}`);
    if (parsed && parsed.addressLine1 && parsed.city && parsed.provinceOrState) {
      mailingAddress = {
        firstName,
        lastName,
        ...parsed,
      };
    }
  }

  if (!mailingAddress && propertyAddress) {
    const parsed = parseUsAddress(propertyAddress);
    if (parsed && parsed.addressLine1 && parsed.city && parsed.provinceOrState) {
      mailingAddress = {
        firstName,
        lastName,
        ...parsed,
      };
    }
  }

  return {
    recipientName,
    firstName,
    propertyShort,
    propertyAddress,
    mailingAddress,
    rescueSlug: matched?.id || slugCandidate || '',
    protectedEquity: matched?.protectedEquity ? Number(matched.protectedEquity) : undefined,
    equityPercent: matched?.equityPercent ? Number(matched.equityPercent) : undefined,
    firstLienRate: matched?.firstLien?.rate ? Number(matched.firstLien.rate) : undefined,
  };
}

/**
 * Generates a calm, dignified, 100% compliant 2nd-touch letter body.
 * NEVER references QR scan tracking and NEVER mentions foreclosure/NOD.
 */
export function buildDefaultSecondTouchBody(params: {
  firstName: string;
  propertyShort: string;
  protectedEquity?: number;
  equityPercent?: number;
  firstLienRate?: number;
}): string {
  const first = params.firstName || 'there';
  const prop = params.propertyShort || 'your California property';

  const equityLine =
    params.protectedEquity && params.protectedEquity >= 100000
      ? `Based on public records, you appear to have built roughly $${Math.round(
          params.protectedEquity / 1000
        ).toLocaleString()}K${params.equityPercent ? ` (${params.equityPercent}%)` : ''} in home equity`
      : `You have spent years building meaningful equity in ${prop}`;

  const rateLine =
    params.firstLienRate && params.firstLienRate > 0 && params.firstLienRate < 5.25
      ? ` alongside an irreplaceable ${params.firstLienRate.toFixed(2)}% first mortgage.`
      : '.';

  return `Dear ${first},

I wanted to send a brief, quiet follow-up to the note I recently shared regarding ${prop}, just in case my first letter arrived at a busy moment.

${equityLine}${rateLine} When property owners explore financing options, many are surprised to learn they do not have to sell at a discount—or give up a low-rate first mortgage—just to access capital or simplify their monthly payments.

At Capital Bridge Solutions, we start by listening. As a licensed California mortgage brokerage (NMLS #252085), we shop a network of over 50 institutional and private lending partners so you can review clear, straightforward options at your own pace:

• Standalone 2nd-position equity options that leave a low-rate 1st mortgage completely intact.
• Optional 12-month equity-funded payment reserve structures for breathing room.
• Fast 7–10 business day closings when timing matters, with zero credit pull required to review illustrative figures.

There is never any pressure or obligation. If you would like to walk through your private numbers—or simply ask a quick question—you can call my direct desk at (949) 339-3555, send a confidential text to (949) 614-6360, or scan the private QR code below anytime.

We are here to help the best possible way we can—with integrity.

Warm regards,
Erol Senel
Mortgage Broker | Capital Bridge Solutions | NMLS #252085`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders a crisp, 1-page US Letter (8.5in x 11in) HTML layout engineered for
 * PostGrid `addressPlacement: "top_first_page"`.
 * Leaves the top 3.25in clean for PostGrid's double-window envelope address block
 * so ZERO sensitive text ever appears through the envelope window.
 */
export function renderSecondTouchLetterHtml(params: {
  propertyAddress: string;
  bodyText: string;
  rescueSlug?: string;
  dateLabel?: string;
}): string {
  const dateStr =
    params.dateLabel ||
    new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  const dealUrl = params.rescueSlug
    ? `https://www.capitalbridgesolutions.com/rescue/${params.rescueSlug}?scan=1&touch=2`
    : 'https://www.capitalbridgesolutions.com/equity-rescue';

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&color=0f172a&bgcolor=ffffff&data=${encodeURIComponent(
    dealUrl
  )}`;

  const paragraphsHtml = params.bodyText
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const escaped = escapeHtml(block).replace(/\n/g, '<br />');
      return `<p style="margin:0 0 7px 0;line-height:1.42;font-size:9.8pt;color:#1e293b;">${escaped}</p>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    @page { size: 8.5in 11in; margin: 0; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      width: 8.5in;
      height: 11in;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
    }
    .address-safe-zone {
      height: 2.95in;
      padding: 0.42in 0.65in 0 4.2in;
      text-align: right;
    }
    .content {
      padding: 0 0.65in 0.35in 0.65in;
    }
  </style>
</head>
<body>
  <!-- Clean top zone reserved for PostGrid return + recipient double-window envelope -->
  <div class="address-safe-zone">
    <img src="https://www.capitalbridgesolutions.com/Capital_Bridge_solutions_Logo_Cropped.png"
         alt="Capital Bridge Solutions"
         style="height:32px;width:auto;display:inline-block;margin-bottom:5px;" />
    <div style="font-size:8.5pt;font-weight:700;color:#0f172a;">Erol Senel, Mortgage Broker</div>
    <div style="font-size:8pt;color:#475569;">NMLS #252085 &bull; (949) 339-3555</div>
    <div style="font-size:8pt;color:#1d4ed8;">info@capitalbridgesolutions.com</div>
    <div style="font-size:8pt;color:#64748b;margin-top:6px;">${escapeHtml(dateStr)}</div>
  </div>

  <div class="content">
    <div style="border-top:1.5px solid #0f172a;padding-top:10px;margin-bottom:10px;">
      <div style="font-size:8pt;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#1d4ed8;">
        Private Property Equity &amp; Financing Follow-Up
      </div>
      ${
        params.propertyAddress
          ? `<div style="font-size:8.8pt;color:#475569;margin-top:2px;">Re: ${escapeHtml(
              params.propertyAddress
            )}</div>`
          : ''
      }
    </div>

    <div>${paragraphsHtml}</div>

    <table style="width:100%;margin-top:10px;border-collapse:collapse;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;">
      <tr>
        <td style="width:86px;padding:8px 10px;vertical-align:middle;">
          <img src="${qrUrl}" alt="Private Review QR" style="width:68px;height:68px;display:block;border:1px solid #e2e8f0;background:#ffffff;padding:2px;" />
        </td>
        <td style="padding:8px 12px 8px 4px;vertical-align:middle;">
          <div style="font-size:7.5pt;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#0f766e;">
            Private Options &amp; 38-Second Overview
          </div>
          <div style="font-size:9pt;font-weight:700;color:#0f172a;margin:2px 0;">
            Scan anytime with your phone camera (no login or credit pull)
          </div>
          <div style="font-size:8pt;color:#475569;">
            Direct Line: <strong>(949) 339-3555</strong> &bull; Confidential Text: <strong>(949) 614-6360</strong><br />
            <span style="color:#1d4ed8;">${escapeHtml(dealUrl.replace(/^https?:\/\//, ''))}</span>
          </div>
        </td>
      </tr>
    </table>

    <div style="margin-top:10px;padding-top:7px;border-top:1px solid #e2e8f0;font-size:6.8pt;color:#64748b;line-height:1.32;">
      Capital Bridge Solutions (Erol Senel, Mortgage Broker, NMLS #252085) is a private mortgage brokerage and is not affiliated with, endorsed by, or acting on behalf of any government agency or your current lender. Illustrative options only; not a commitment to lend. Rates and terms subject to review and qualification. Equal Housing Opportunity.
    </div>
  </div>
</body>
</html>`;
}

/**
 * Calls PostGrid Print & Mail API v1 to create a USPS First-Class letter.
 * Automatically runs in Free Test Sandbox when POSTGRID_API_KEY starts with `test_sk_`.
 */
export async function sendPostGridLetter(params: {
  to: PostGridAddress;
  html: string;
  description: string;
  metadata?: Record<string, string>;
  idempotencyKey?: string;
}): Promise<PostGridSendResult> {
  const cfg = getPostGridConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      mode: 'test',
      error: 'POSTGRID_API_KEY is not configured in environment variables.',
    };
  }

  const headers: Record<string, string> = {
    'x-api-key': cfg.apiKey,
    'Content-Type': 'application/json',
  };
  if (params.idempotencyKey) {
    headers['Idempotency-Key'] = params.idempotencyKey;
  }

  const payload = {
    description: params.description.slice(0, 180),
    to: {
      firstName: params.to.firstName || 'Homeowner',
      lastName: params.to.lastName || '',
      addressLine1: params.to.addressLine1,
      ...(params.to.addressLine2 ? { addressLine2: params.to.addressLine2 } : {}),
      city: params.to.city,
      provinceOrState: params.to.provinceOrState,
      postalOrZip: params.to.postalOrZip,
      countryCode: params.to.countryCode || 'US',
    },
    from: {
      firstName: cfg.returnAddress.firstName,
      lastName: cfg.returnAddress.lastName,
      companyName: cfg.returnAddress.companyName,
      addressLine1: cfg.returnAddress.addressLine1,
      city: cfg.returnAddress.city,
      provinceOrState: cfg.returnAddress.provinceOrState,
      postalOrZip: cfg.returnAddress.postalOrZip,
      countryCode: cfg.returnAddress.countryCode,
    },
    html: params.html,
    addressPlacement: 'top_first_page',
    color: true,
    doubleSided: false,
    mailType: 'usps_first_class',
    metadata: params.metadata || {},
  };

  try {
    const res = await fetch('https://api.postgrid.com/print-mail/v1/letters', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        ok: false,
        mode: cfg.mode,
        error:
          data?.error?.message ||
          data?.message ||
          `PostGrid API returned HTTP ${res.status}`,
      };
    }

    // PostGrid renders the PDF proof asynchronously (~1.5-2.5s); poll briefly so UI/Telegram gets the clickable proof link immediately
    let pdfUrl: string | undefined = data.url || undefined;
    if (!pdfUrl && data.id) {
      for (let attempt = 0; attempt < 3; attempt++) {
        await new Promise((r) => setTimeout(r, 2000));
        try {
          const pollRes = await fetch(
            `https://api.postgrid.com/print-mail/v1/letters/${encodeURIComponent(data.id)}`,
            { headers: { 'x-api-key': cfg.apiKey } }
          );
          if (pollRes.ok) {
            const polled = await pollRes.json();
            if (polled.url) {
              pdfUrl = polled.url;
              break;
            }
          }
        } catch {
          break;
        }
      }
    }

    return {
      ok: true,
      mode: cfg.mode,
      letterId: data.id,
      status: data.status || 'ready',
      pdfUrl,
      expectedDeliveryDate: data.sendDate || undefined,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      mode: cfg.mode,
      error: err instanceof Error ? err.message : 'PostGrid network error',
    };
  }
}
