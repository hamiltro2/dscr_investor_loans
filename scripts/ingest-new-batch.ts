/**
 * CAPITAL BRIDGE SOLUTIONS — REPEATABLE MULTI-BATCH INGESTION ENGINE
 *
 * Usage:
 *   npx tsx scripts/ingest-new-batch.ts --batch "OC_SB_Batch2" path/to/file1.csv [path/to/file2.csv ...]
 *
 * What it does in one safe, append-only run:
 *   1. Reads any PropertyRadar or Title Company NOD / Preforeclosure CSV(s) with flexible header mapping.
 *   2. Exports a printer-ready 31-column C-Fold Pull-Tab CSV to exports/<batch>_PullTab_Master_<N>.csv
 *      (exact same 31 columns already mapped in Justin's C-Fold VDP template!).
 *   3. Safely APPENDS (never overwrites) new Private Deal pages into config/rescue-leads.json
 *      so all previously mailed QR codes remain live forever.
 *   4. Safely APPENDS (never overwrites) full unredacted server-only underwriting dossiers into
 *      config/rescue-dossiers-private.json so Erol's automatic Email + Telegram dossiers &
 *      /admin/leads live-call lookup immediately cover the new batch too.
 */

import fs from 'fs';
import path from 'path';

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  result.push(current.trim());
  return result;
}

function readCsvFile(filePath: string): Record<string, string>[] {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const headers = parseCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = values[idx] ?? '';
    });
    rows.push(obj);
  }
  return rows;
}

function pickField(row: Record<string, string>, candidates: string[]): string {
  const keys = Object.keys(row);
  for (const cand of candidates) {
    if (row[cand] !== undefined && String(row[cand]).trim() !== '') {
      return String(row[cand]).trim();
    }
    const lowerCand = cand.toLowerCase();
    const found = keys.find((k) => k.toLowerCase() === lowerCand && String(row[k]).trim() !== '');
    if (found) return String(row[found]).trim();
  }
  return '';
}

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function cleanText(str: string): string {
  if (!str) return '';
  return str
    .replace(/\b(\d+)(St|Nd|Rd|Th)\b/g, (_, num, suf) => `${num}${suf.toLowerCase()}`)
    .replace(/\bLlc\b/gi, 'LLC')
    .replace(/\bLp\b/gi, 'LP')
    .replace(/\bInc\b/gi, 'Inc.')
    .replace(/\bFsb\b/gi, 'FSB')
    .replace(/\bNa\b/g, 'N.A.')
    .replace(/\bHeloc\b/gi, 'HELOC')
    .replace(/\bTr\b/gi, 'Trust')
    .trim();
}

function toNum(v: string): number {
  const n = parseFloat(String(v || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function formatCompactMoney(amount: number): string {
  if (!isFinite(amount) || amount <= 0) return '$100K+';
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(2)}M`;
  return `$${Math.round(amount / 1000).toLocaleString()}K`;
}

function formatNameList(raw: string, fallback: string): string {
  if (!raw) return fallback;
  const parts = raw
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      if (p.includes(',')) {
        const [last, rest] = p.split(',').map((x) => x.trim());
        if (rest && last) return `${rest} ${last}`;
      }
      return p;
    });
  return cleanText(parts.join(' & ') || fallback);
}

function computeMonthlyPI(principal: number, annualRatePct: number, years = 30): number {
  if (principal <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r <= 0) return Math.round(principal / n);
  return Math.round((principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1));
}

function slugifyAddress(street: string, city: string, apn: string, usedSlugs: Set<string>): string {
  const baseRaw = street || `${city}-${apn}`;
  const cleanedStreet = baseRaw.replace(/\b(apt|unit|ste|suite|#)\s*[a-z0-9-]+$/i, '').trim();
  let slug = cleanedStreet
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) slug = `parcel-${apn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  if (usedSlugs.has(slug)) {
    const citySlug = city.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const withCity = citySlug ? `${slug}-${citySlug}` : `${slug}-${apn.replace(/[^a-z0-9]/gi, '').slice(-4)}`;
    slug = usedSlugs.has(withCity)
      ? `${withCity}-${apn.replace(/[^a-z0-9]/gi, '').slice(-4)}`
      : withCity;
  }
  usedSlugs.add(slug);
  return slug;
}

function printHelp() {
  console.log(`
Capital Bridge Solutions — Repeatable Multi-Batch Ingestion Engine

Usage:
  npx tsx scripts/ingest-new-batch.ts --batch "Batch_Name" <file1.csv> [file2.csv ...]

Options:
  --batch <name>   Label for the exported printer CSV (default: New_Batch_<YYYY-MM-DD>)
  --dry-run        Preview counts without writing JSON/CSV files
  --help           Show this help message
`);
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }

  let batchName = `New_Batch_${new Date().toISOString().split('T')[0]}`;
  let dryRun = false;
  const inputFiles: string[] = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--batch' && args[i + 1]) {
      batchName = args[++i].replace(/[^a-zA-Z0-9_-]/g, '_');
    } else if (args[i] === '--dry-run') {
      dryRun = true;
    } else {
      inputFiles.push(args[i]);
    }
  }

  if (inputFiles.length === 0) {
    console.error('Error: Provide at least one CSV file path.');
    process.exit(1);
  }

  const livePath = path.join(process.cwd(), 'config', 'rescue-leads.json');
  const dossierPath = path.join(process.cwd(), 'config', 'rescue-dossiers-private.json');

  const existingLive: any[] = fs.existsSync(livePath)
    ? JSON.parse(fs.readFileSync(livePath, 'utf8'))
    : [];
  const existingDossiers: any[] = fs.existsSync(dossierPath)
    ? JSON.parse(fs.readFileSync(dossierPath, 'utf8'))
    : [];

  const usedSlugs = new Set<string>(existingLive.map((l) => String(l.id).toLowerCase()));
  const existingLiveByApn = new Map<string, any>();
  for (const l of existingLive) {
    const norm = String(l.apn || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
    if (norm) existingLiveByApn.set(norm, l);
  }
  const existingDossierSlugs = new Set<string>(existingDossiers.map((d) => String(d.slug).toLowerCase()));

  const csvHeaders = [
    'Batch_County', 'Slug_ID', 'APN', 'Owner_Occupied', 'Recipient_Name', 'Salutation',
    'Mail_Street', 'Mail_City', 'Mail_State', 'Mail_ZIP', 'Subject_Property', 'Subject_City',
    'Stat1_Label', 'Stat1_Value', 'Stat2_Label', 'Stat2_Value', 'Stat3_Label', 'Stat3_Value',
    'PullTab_Headline', 'Body_Paragraph_1', 'Body_Paragraph_2', 'Option_1_Bullet',
    'Option_2_Bullet', 'Closing_Line', 'Signer_Name', 'Signer_Title', 'Signer_Company_NMLS',
    'Signer_Contact', 'QR_Badge', 'QR_URL', 'Short_URL',
  ];

  const printerRows: string[][] = [];
  let addedLiveCount = 0;
  let addedDossierCount = 0;
  let reusedExistingCount = 0;

  for (const csvFile of inputFiles) {
    if (!fs.existsSync(csvFile)) {
      console.error(`File not found: ${csvFile}`);
      process.exit(1);
    }
    const rows = readCsvFile(csvFile);
    for (const r of rows) {
      const street = cleanText(pickField(r, ['Property Address', 'Site Address', 'Situs Address', 'Address']));
      const city = cleanText(pickField(r, ['City', 'Property City', 'Site City', 'Situs City']));
      const state = pickField(r, ['State', 'Property State', 'Site State']) || 'CA';
      const zip = pickField(r, ['ZIP Code', 'Zip', 'Property Zip', 'Site Zip']);
      const zip4 = pickField(r, ['ZIP4', 'Zip4']);
      if (!street || !city) continue;

      const county = cleanText(pickField(r, ['County Name', 'County']) || 'California County');
      const apn = pickField(r, ['APN', 'Parcel Number', 'Assessor Parcel Number', 'Parcel ID']) || 'On Record';
      const normApn = apn.replace(/[^a-z0-9]/gi, '').toLowerCase();

      const ownerFormatted = cleanText(
        pickField(r, ['Owner Name(s) Formatted', 'Owner Name', 'Owner 1 Full Name', 'Owner Names']) ||
          'Property Owner'
      );
      const rawOwnerNames = pickField(r, ['Owner Names', 'Owner 1 Full Name', 'Owner Name']);
      const recordedOwners = formatNameList(rawOwnerNames, ownerFormatted);
      const salutationRaw =
        pickField(r, ['Owner 1 First Name', 'First Name']) ||
        recordedOwners.split(/[\s&]+/)[0] ||
        'Homeowner';
      const salutation = cleanText(salutationRaw);
      const ownerOccupied = /^y|true|1|owner/i.test(
        pickField(r, ['Owner Occupied Residential', 'Owner Occupied', 'Occupancy']) || 'Yes'
      );

      const mailStreet = cleanText(pickField(r, ['Mailing Address', 'Mail Address', 'Mail Street']) || street);
      const mailCity = cleanText(pickField(r, ['Mailing City', 'Mail City']) || city);
      const mailState = pickField(r, ['Mailing State', 'Mail State']) || state;
      const mailZip = pickField(r, ['Mailing ZIP Code', 'Mail Zip', 'Mailing Zip']) || zip;
      const mailZip4 = pickField(r, ['Mailing Zip4', 'Mail Zip4']) || zip4;

      const fullPropAddress = `${street}, ${city}, ${state} ${zip}`.trim();
      const propShort = `${street}, ${city}`;
      const mailingFull = `${mailStreet}, ${mailCity}, ${mailState} ${mailZip}${mailZip4 ? `-${mailZip4}` : ''}`;

      const loan1Amt = Math.round(toNum(pickField(r, ['1st Mortgage Loan Amount', 'First Loan Amount', 'Loan 1 Amount', 'Open Loan 1 Amount'])));
      const loan1Rate = toNum(pickField(r, ['1st Mortgage Interest Rate', 'First Loan Rate', 'Loan 1 Rate'])) || 6.25;
      const loan2Amt = Math.round(toNum(pickField(r, ['2nd Mortgage Loan Amount', 'Second Loan Amount', 'Loan 2 Amount', 'Open Loan 2 Amount'])));
      const loan2Rate = toNum(pickField(r, ['2nd Mortgage Interest Rate', 'Second Loan Rate', 'Loan 2 Rate'])) || (loan2Amt > 0 ? 7.5 : 0);

      const totalDebt = loan1Amt + loan2Amt;
      let ltvPct = toNum(pickField(r, ['Current LTV', 'CLTV', 'LTV', 'Combined LTV']));
      let equityPct = toNum(pickField(r, ['Equity Percentage', 'Equity %', 'Est Equity %']));
      let estValue = Math.round(toNum(pickField(r, ['Estimated Value', 'Est Value', 'AVM', 'Property Value', 'Market Value'])));

      if (!estValue && ltvPct > 0 && totalDebt > 0) {
        estValue = Math.round(totalDebt / (ltvPct / 100));
      }
      if (!estValue && totalDebt > 0) {
        estValue = Math.round(totalDebt * 1.85);
      }
      if (!ltvPct && estValue > 0 && totalDebt > 0) {
        ltvPct = Math.round((totalDebt / estValue) * 1000) / 10;
      }
      if (!equityPct && ltvPct > 0) {
        equityPct = Math.round((100 - ltvPct) * 10) / 10;
      }
      const protectedEquity = Math.max(0, estValue - totalDebt);
      const equityCompact = formatCompactMoney(protectedEquity);
      const hasLowFirstRate = loan1Amt > 0 && loan1Rate > 0 && loan1Rate < 5.25;

      // Reuse existing slug if this APN was already ingested in an earlier batch
      const priorLead = normApn ? existingLiveByApn.get(normApn) : null;
      const slug = priorLead ? priorLead.id : slugifyAddress(street, city, apn, usedSlugs);
      const qrUrl = `https://www.capitalbridgesolutions.com/rescue/${slug}?scan=1`;
      const shortUrl = `capitalbridgesolutions.com/rescue/${slug}`;

      const stat1Label = 'PROTECTED EQUITY';
      const stat1Value = `${equityCompact} (${Math.round(equityPct)}%)`;
      const stat2Label = hasLowFirstRate ? '1ST LIEN (KEEP)' : '1ST MORTGAGE';
      const stat2Value = loan1Amt > 0 ? `${loan1Rate.toFixed(2)}%${hasLowFirstRate ? ' Fixed' : ''}` : 'Review Ready';
      const stat3Label = loan2Amt > 0 && !hasLowFirstRate ? '2ND LIEN TARGET' : 'COMBINED LTV';
      const stat3Value = loan2Amt > 0 && !hasLowFirstRate ? `$${loan2Amt.toLocaleString()}` : `${ltvPct.toFixed(1)}% LTV`;

      const headline = hasLowFirstRate
        ? `${salutation} — Protect Your ${equityCompact} in ${city} Equity Without Losing Your ${loan1Rate.toFixed(2)}% 1st Mortgage.`
        : `${salutation} — Don't Hand Away ${equityCompact} in ${city} Equity Over a Solvable Default.`;

      const bodyP1 = hasLowFirstRate
        ? `Opportunistic cash buyers send lowball offers the moment a Notice of Default hits ${street}. You didn't build ${Math.round(equityPct)}% equity (~${equityCompact}) in your property to give it away—and you shouldn't have to lose your ${loan1Rate.toFixed(2)}% first mortgage.`
        : `Opportunistic cash buyers flood your mailbox with lowball offers the moment a Notice of Default is recorded. With ${Math.round(equityPct)}% protected equity (~${equityCompact}) and a ${ltvPct.toFixed(1)}% LTV on ${street}, you have strong options to keep your property.`;

      const bodyP2 =
        loan2Amt > 0
          ? `I personally reviewed the two loans recorded on ${propShort}. Here is how we can help resolve this cleanly:`
          : `I personally reviewed your recorded loan profile for ${propShort} (${ltvPct.toFixed(1)}% LTV). Here are two clean paths forward:`;

      const opt1 = hasLowFirstRate
        ? `Keep Your ${loan1Rate.toFixed(2)}% 1st Mortgage Intact: Arrange a standalone 2nd-position reinstatement loan in 7–10 business days to cure all arrears without touching your low first rate.`
        : `Stop the Default in 7–10 Business Days: Arrange a fast reinstatement facility or full 30-year fixed consolidation to cure all arrears immediately.`;

      const opt2 = `Equity-Backed Breathing Room: Use a small slice of your existing ${Math.round(equityPct)}% equity to build monthly payment reserves so you can stabilize on your own timeline.`;

      const closingLine =
        'Scan your private QR code below to review your custom numbers confidentially (no login or credit pull), or call/email me directly.';

      printerRows.push([
        county, slug, apn, ownerOccupied ? 'Yes' : 'No', ownerFormatted, salutation,
        mailStreet, mailCity, mailState, mailZip, propShort, city,
        stat1Label, stat1Value, stat2Label, stat2Value, stat3Label, stat3Value,
        headline, bodyP1, bodyP2, opt1, opt2, closingLine,
        'Erol Senel', 'Mortgage Broker', 'Capital Bridge Solutions • NMLS #252085',
        '(949) 339-3555 • info@capitalbridgesolutions.com', 'PRIVATE DEAL', qrUrl, shortUrl,
      ]);

      const beds = toNum(pickField(r, ['Bedrooms', 'Beds']));
      const baths = toNum(pickField(r, ['Bathrooms', 'Baths']));
      const sqFt = Math.round(toNum(pickField(r, ['Building / Living Area SF', 'SqFt', 'Living Area'])));
      const lotSqFt = Math.round(toNum(pickField(r, ['Lot Size SF / Acre', 'Lot Size'])));
      const yearBuilt = Math.round(toNum(pickField(r, ['Year Built'])));
      const annualTaxes = toNum(pickField(r, ['Current Year Tax Amount', 'Annual Taxes', 'Tax Amount']));
      const taxesDelinquent = /^y|true|1/i.test(pickField(r, ['Delinquent Taxes']));
      const delinquentTaxYear = pickField(r, ['Delinquent Tax Year']) || null;
      const propType = cleanText(pickField(r, ['Detailed Property Type', 'Property Type']) || 'Single Family Residential');
      const filingPhone = pickField(r, ['Phone Number', 'Phone']) || '';
      const purchaseDate = pickField(r, ['Sale Recording Date', 'Purchase Date']) || null;
      const purchasePrice = Math.round(toNum(pickField(r, ['Sale Price', 'Purchase Price']))) || null;

      if (!priorLead) {
        const firstPI = computeMonthlyPI(loan1Amt, loan1Rate, 30);
        const secondPI = loan2Amt > 0 ? computeMonthlyPI(loan2Amt, loan2Rate, 15) : 0;
        const rescue2ndLoan = Math.max(45000, Math.round((loan2Amt + 25000) / 5000) * 5000);
        const fullRefiLoan = Math.max(100000, Math.round((totalDebt + 35000) / 5000) * 5000);

        const newLiveLead = {
          id: slug,
          ownerOccupied,
          hasSecondLien: loan2Amt > 0,
          heroImage: ownerOccupied ? '/images/cbs_equity_protected_advisor.jpg' : '/images/cbs_coastal_equity_saved.jpg',
          heroCaption: hasLowFirstRate
            ? `Capital Bridge Solutions Private Deal • Stop the Default Without Losing Your ${loan1Rate.toFixed(2)}% 1st Mortgage`
            : `Capital Bridge Solutions Private Deal • Protect Your ${equityCompact} Equity in ${city}`,
          county,
          apn,
          ownerEntity: ownerOccupied ? 'Recorded Property Owner' : ownerFormatted,
          ownerPerson: ownerFormatted,
          ownerSalutation: salutation,
          ownerRole: ownerOccupied ? 'Homeowner' : 'Property Owner',
          uncoveredEmail: '',
          uncoveredPhone: filingPhone || 'Not Listed in Filing',
          propertyAddress: fullPropAddress,
          propertyShort: propShort,
          mailingAddress: mailStreet,
          mailingCityStateZip: `${mailCity}, ${mailState} ${mailZip}`,
          propertyType: propType,
          bedsBaths: beds && baths ? `${beds} Bed / ${baths} Bath` : propType,
          sqFt,
          lotSqFt,
          yearBuilt,
          purchaseDate: purchaseDate || 'Recorded',
          purchasePrice: purchasePrice || 0,
          estimatedValue: estValue,
          totalDebt,
          protectedEquity,
          equityPercent: Math.round(equityPct * 10) / 10,
          ltvPercent: Math.round(ltvPct * 10) / 10,
          annualTaxes,
          taxesDelinquent,
          taxStatusNote: taxesDelinquent
            ? `Delinquent${delinquentTaxYear ? ` (${delinquentTaxYear})` : ''} — $${annualTaxes.toLocaleString()}/yr`
            : `Paid Current ($${annualTaxes.toLocaleString()}/yr)`,
          headlineBadge: `${county.toUpperCase()} PRIVATE EQUITY REVIEW`,
          forensicSummary: bodyP1,
          painPointTitle:
            loan2Amt > 0
              ? `$${loan2Amt.toLocaleString()} 2nd-Position Lien & Default Pressure Behind $${loan1Amt.toLocaleString()} 1st Mortgage`
              : `Notice of Default Arrears on Low-${ltvPct.toFixed(1)}% LTV Property With ~${equityCompact} Protected Equity`,
          currentMonthlyCombinedPI: firstPI + secondPI,
          firstLien: {
            position: '1st Mortgage',
            amount: loan1Amt,
            rate: loan1Rate,
            rateType: cleanText(pickField(r, ['1st Mortgage Financing']) || 'Fixed Rate'),
            originatedLender: `Recorded ${pickField(r, ['1st Mortgage Recording Date']) || 'On Record'}`,
            currentLender: 'Existing 1st-Position Mortgage',
            recordedDate: pickField(r, ['1st Mortgage Recording Date']) || 'Recorded',
            maturityDate: pickField(r, ['1st Mortgage Maturity Date']) || 'Active Lien',
            monthlyPI: firstPI,
            verdict: hasLowFirstRate ? 'PROTECT & KEEP INTACT' : 'REVIEW FOR CONSOLIDATION',
            verdictColor: hasLowFirstRate ? 'emerald' : 'blue',
            verdictNote: hasLowFirstRate
              ? `Low ${loan1Rate.toFixed(2)}% rate saves thousands per year—keep this 1st mortgage untouched.`
              : `Strong equity position supports refinancing or curing default arrears rapidly.`,
          },
          secondLien: {
            position: loan2Amt > 0 ? '2nd Mortgage (Cure Target)' : '2nd Lien Position',
            amount: loan2Amt,
            rate: loan2Rate,
            rateType: loan2Amt > 0 ? cleanText(pickField(r, ['2nd Mortgage Financing']) || 'Fixed Rate') : 'None',
            originatedLender: loan2Amt > 0 ? `Recorded ${pickField(r, ['2nd Mortgage Recording Date']) || 'On Record'}` : 'None',
            currentLender: loan2Amt > 0 ? 'Existing 2nd-Position Loan' : 'No 2nd Lien Recorded',
            recordedDate: pickField(r, ['2nd Mortgage Recording Date']) || '',
            maturityDate: loan2Amt > 0 ? 'Active Lien' : '',
            monthlyPI: secondPI,
            verdict: loan2Amt > 0 ? 'TARGET FOR STANDALONE TAKEOUT' : 'OPEN 2ND-LIEN EQUITY LANE',
            verdictColor: 'amber',
            verdictNote: loan2Amt > 0
              ? 'Pay off or restructure via standalone 2nd-position loan without losing your 1st mortgage.'
              : 'Available equity supports a clean standalone 2nd-position cure.',
          },
          options: [
            {
              id: 'option-a',
              tag: hasLowFirstRate ? `KEEP YOUR ${loan1Rate.toFixed(2)}% 1ST MORTGAGE` : 'FAST 2ND-POSITION CURE',
              title: 'Standalone 2nd-Position Takeout & Arrears Cure',
              subtitle: `Cure all default arrears${loan2Amt > 0 ? ` and pay off the $${loan2Amt.toLocaleString()} second lien` : ''} while keeping your existing $${loan1Amt.toLocaleString()} first mortgage untouched.`,
              newLoanAmount: rescue2ndLoan,
              keepsFirstLien: true,
              blendedEffectiveRate: Math.round(((loan1Amt * loan1Rate + rescue2ndLoan * 9.5) / Math.max(1, loan1Amt + rescue2ndLoan)) * 100) / 100,
              newMonthlyOutOfPocket: firstPI,
              newMonthlyWithoutReserve: firstPI + computeMonthlyPI(rescue2ndLoan, 9.5, 30),
              reserveAvailable: true,
              reserveMonths: 12,
              closingTimeline: '7–10 Business Days',
              highlights: [
                `Preserves your existing $${loan1Amt.toLocaleString()} first mortgage (${loan1Rate.toFixed(2)}%) and Prop 13 tax base`,
                'Cures all recorded Notice of Default arrears rapidly at closing',
                `Protective post-close equity cushion (~${equityCompact} in owner equity)`,
                'Optional 12-Month Payment Reserve sets out-of-pocket payments on the new facility to $0/mo for 12 months',
              ],
            },
            {
              id: 'option-b',
              tag: 'FULL 30-YEAR CONSOLIDATION',
              title: '30-Year Fixed Full Debt Consolidation',
              subtitle: `Consolidate $${totalDebt.toLocaleString()} + arrears into one clean 30-year fixed mortgage to stop the default permanently.`,
              newLoanAmount: fullRefiLoan,
              keepsFirstLien: false,
              blendedEffectiveRate: 6.49,
              newMonthlyOutOfPocket: 0,
              newMonthlyWithoutReserve: computeMonthlyPI(fullRefiLoan, 6.49, 30),
              reserveAvailable: true,
              reserveMonths: 12,
              closingTimeline: '7–10 Business Days',
              highlights: [
                'Pays off existing mortgage balance(s) + all default arrears in one clean closing',
                `Flexible equity-backed qualification tailored around your ${Math.round(equityPct)}% equity position`,
                `Protects your ~${equityCompact} equity from discounted cash-buyer offers`,
                'Optional equity-funded payment reserve for immediate monthly cash-flow relief',
              ],
            },
          ],
          letterDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          letterSubject: headline,
          letterParagraphs: [bodyP1, bodyP2],
          letterBullets: [],
          letterSolutionIntro: '',
          letterSolutions: [opt1, opt2],
          letterClosing: closingLine,
          letterPs: '',
        };

        existingLive.push(newLiveLead);
        if (normApn) existingLiveByApn.set(normApn, newLiveLead);
        addedLiveCount++;
      } else {
        reusedExistingCount++;
      }

      if (!existingDossierSlugs.has(slug.toLowerCase())) {
        existingDossiers.push({
          slug,
          county,
          apn,
          recordedOwners,
          formattedOwner: ownerFormatted,
          ownerOccupied,
          propertyAddress: fullPropAddress,
          mailingAddress: mailingFull,
          propertyType: propType,
          beds: beds || null,
          baths: baths || null,
          sqFt: sqFt || null,
          lotSqFt: lotSqFt || null,
          yearBuilt: yearBuilt || null,
          purchaseDate,
          purchasePrice,
          estimatedValue: estValue,
          totalDebt,
          protectedEquity,
          equityPercent: Math.round(equityPct * 100) / 100,
          ltvPercent: Math.round(ltvPct * 100) / 100,
          annualTaxes,
          taxesDelinquent,
          delinquentTaxYear,
          foreclosureType: cleanText(pickField(r, ['Foreclosure Type']) || 'Notice Of Default'),
          filingPhone: filingPhone || null,
          firstLien:
            loan1Amt > 0
              ? {
                  amount: loan1Amt,
                  rate: loan1Rate,
                  rateType: cleanText(pickField(r, ['1st Mortgage Financing']) || 'Fixed Rate'),
                  loanType: cleanText(pickField(r, ['1st Mortgage Loan Type']) || ''),
                  termYears: toNum(pickField(r, ['1st Mortgage Term (Years)'])) || null,
                  lender: cleanText(
                    pickField(r, ['1st Mortgage Lender Name - Current', '1st Mortgage Lender Name - Originated', '1st Lender', 'First Lender'])
                  ),
                  lenderType: cleanText(pickField(r, ['1st Mortgage Lender Type']) || ''),
                  recordedDate: pickField(r, ['1st Mortgage Recording Date', '1st Loan Date']) || null,
                  maturityDate: pickField(r, ['1st Mortgage Maturity Date']) || null,
                  docNumber: pickField(r, ['1st Mortgage Doc Number']) || null,
                }
              : null,
          secondLien:
            loan2Amt > 0
              ? {
                  amount: loan2Amt,
                  rate: loan2Rate,
                  rateType: cleanText(pickField(r, ['2nd Mortgage Financing']) || 'Fixed Rate'),
                  loanType: cleanText(pickField(r, ['2nd Mortgage Loan Type']) || ''),
                  termYears: toNum(pickField(r, ['2nd Mortgage Term (Years)'])) || null,
                  lender: cleanText(
                    pickField(r, ['2nd Mortgage Lender Name - Current', '2nd Mortgage Lender Name - Originated', '2nd Lender', 'Second Lender'])
                  ),
                  lenderType: cleanText(pickField(r, ['2nd Mortgage Lender Type']) || ''),
                  recordedDate: pickField(r, ['2nd Mortgage Recording Date', '2nd Loan Date']) || null,
                  maturityDate: pickField(r, ['2nd Mortgage Maturity Date']) || null,
                  docNumber: pickField(r, ['2nd Mortgage Doc Number']) || null,
                }
              : null,
        });
        existingDossierSlugs.add(slug.toLowerCase());
        addedDossierCount++;
      }
    }
  }

  const exportsDir = path.join(process.cwd(), 'exports');
  const outCsvPath = path.join(exportsDir, `${batchName}_PullTab_Master_${printerRows.length}.csv`);

  console.log(`\nBatch Summary (${batchName}):`);
  console.log(`- Printer CSV rows prepared: ${printerRows.length}`);
  console.log(`- New live Private Deal pages appended: ${addedLiveCount} (reused existing APNs: ${reusedExistingCount})`);
  console.log(`- New server-only Erol underwriting dossiers appended: ${addedDossierCount}`);
  console.log(`- Total live Private Deal pages after append: ${existingLive.length}`);
  console.log(`- Total private dossiers after append: ${existingDossiers.length}`);

  if (dryRun) {
    console.log('\n[DRY RUN] No files written.');
    return;
  }

  fs.mkdirSync(exportsDir, { recursive: true });
  const csvContent = [
    csvHeaders.join(','),
    ...printerRows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  fs.writeFileSync(outCsvPath, csvContent, 'utf8');
  fs.writeFileSync(livePath, JSON.stringify(existingLive, null, 2), 'utf8');
  fs.writeFileSync(dossierPath, JSON.stringify(existingDossiers, null, 2), 'utf8');

  console.log(`\n✅ Exported Justin's printer CSV -> ${outCsvPath}`);
  console.log(`✅ Updated ${livePath} (append-only, all previous batches preserved)`);
  console.log(`✅ Updated ${dossierPath} (append-only, all previous batches preserved)`);
  console.log('\nNext step: git add config/rescue-leads.json config/rescue-dossiers-private.json && git commit && git push origin main');
}

main();
