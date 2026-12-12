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
    .trim();
}

function toNum(v: string): number {
  const n = parseFloat(String(v || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function formatNameList(raw: string, fallback: string): string {
  if (!raw) return fallback;
  // Convert "Rubio, Diego Armando Castro; Ramtrez, Luis Castro" -> "Diego Armando Castro Rubio & Luis Castro Ramtrez"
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

const UPLOADS_DIR =
  'C:/Users/hamil/.gemini/antigravity/brain/9e898f82-6574-4b17-bfa6-dbe581b170c1/.user_uploaded';

const RAW_FILES = [
  path.join(UPLOADS_DIR, 'media_1794283466251_e6ff8130.csv'), // Los Angeles (733)
  path.join(UPLOADS_DIR, 'media_1794283466252_3258cc30.csv'), // Riverside (225)
];

const liveLeadsPath = path.join(process.cwd(), 'config', 'rescue-leads.json');
const liveLeads: any[] = JSON.parse(fs.readFileSync(liveLeadsPath, 'utf8'));

// Index live leads by APN + normalized street so every dossier maps to its exact live slug
const slugByApn = new Map<string, any>();
const slugByAddr = new Map<string, any>();
for (const l of liveLeads) {
  const normApn = String(l.apn || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  if (normApn) slugByApn.set(normApn, l);
  const normAddr = String(l.propertyAddress || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normAddr) slugByAddr.set(normAddr, l);
}

const dossiers: any[] = [];
const seenSlugs = new Set<string>();

for (const csvPath of RAW_FILES) {
  if (!fs.existsSync(csvPath)) {
    console.warn('Missing raw CSV:', csvPath);
    continue;
  }
  const rows = readCsvFile(csvPath);
  for (const r of rows) {
    const apn = (r['APN'] || '').trim();
    const normApn = apn.replace(/[^a-z0-9]/gi, '').toLowerCase();
    const street = cleanText(r['Property Address'] || '');
    const city = cleanText(r['City'] || '');
    const state = (r['State'] || 'CA').trim();
    const zip = (r['ZIP Code'] || '').trim();
    const zip4 = (r['ZIP4'] || '').trim();
    const fullAddr = `${street}, ${city}, ${state} ${zip}`.trim();
    const normAddr = fullAddr.toLowerCase().replace(/[^a-z0-9]/g, '');

    const liveMatch = slugByApn.get(normApn) || slugByAddr.get(normAddr);
    if (!liveMatch) continue;
    if (seenSlugs.has(liveMatch.id)) continue;
    seenSlugs.add(liveMatch.id);

    const mailStreet = cleanText(r['Mailing Address'] || street);
    const mailCity = cleanText(r['Mailing City'] || city);
    const mailState = (r['Mailing State'] || state).trim();
    const mailZip = (r['Mailing ZIP Code'] || zip).trim();
    const mailZip4 = (r['Mailing Zip4'] || zip4).trim();
    const mailingFull = `${mailStreet}, ${mailCity}, ${mailState} ${mailZip}${mailZip4 ? `-${mailZip4}` : ''}`;

    const loan1Amt = toNum(r['1st Mortgage Loan Amount']) || liveMatch.firstLien?.amount || 0;
    const loan1Rate = toNum(r['1st Mortgage Interest Rate']) || liveMatch.firstLien?.rate || 0;
    const loan2Amt = toNum(r['2nd Mortgage Loan Amount']) || (liveMatch.secondLien?.rate > 0 ? liveMatch.secondLien.amount : 0);
    const loan2Rate = toNum(r['2nd Mortgage Interest Rate']) || (liveMatch.secondLien?.rate > 0 ? liveMatch.secondLien.rate : 0);

    const totalDebt = Math.round(loan1Amt + loan2Amt);
    const ltvPct = toNum(r['Current LTV']) || liveMatch.ltvPercent || 50;
    const eqPct = toNum(r['Equity Percentage']) || liveMatch.equityPercent || Math.max(0, 100 - ltvPct);
    const estValue =
      liveMatch.estimatedValue ||
      (ltvPct > 0 && totalDebt > 0 ? Math.round(totalDebt / (ltvPct / 100)) : 0);
    const protectedEquity = Math.max(0, estValue - totalDebt);

    const beds = toNum(r['Bedrooms']);
    const baths = toNum(r['Bathrooms']);
    const sqft = toNum(r['Building / Living Area SF']) || liveMatch.sqFt || 0;
    const lotSqft = toNum(r['Lot Size SF / Acre']) || liveMatch.lotSqFt || 0;
    const yearBuilt = toNum(r['Year Built']) || liveMatch.yearBuilt || 0;

    dossiers.push({
      slug: liveMatch.id,
      county: cleanText(r['County Name'] || liveMatch.county || 'Los Angeles County'),
      apn,
      recordedOwners: formatNameList(r['Owner Names'] || '', liveMatch.ownerPerson),
      formattedOwner: cleanText(r['Owner Name(s) Formatted'] || liveMatch.ownerPerson),
      ownerOccupied: /^yes$/i.test(r['Owner Occupied Residential'] || ''),
      propertyAddress: fullAddr,
      mailingAddress: mailingFull,
      propertyType: cleanText(r['Detailed Property Type'] || liveMatch.propertyType || 'Single Family Residential'),
      beds: beds || null,
      baths: baths || null,
      sqFt: sqft || null,
      lotSqFt: lotSqft || null,
      yearBuilt: yearBuilt || null,
      purchaseDate: (r['Sale Recording Date'] || '').trim() || null,
      purchasePrice: toNum(r['Sale Price']) || null,
      estimatedValue: estValue,
      totalDebt,
      protectedEquity,
      equityPercent: Math.round(eqPct * 100) / 100,
      ltvPercent: Math.round(ltvPct * 100) / 100,
      annualTaxes: toNum(r['Current Year Tax Amount']) || liveMatch.annualTaxes || 0,
      taxesDelinquent: /^yes$/i.test(r['Delinquent Taxes'] || ''),
      delinquentTaxYear: (r['Delinquent Tax Year'] || '').trim() || null,
      foreclosureType: cleanText(r['Foreclosure Type'] || 'Notice Of Default'),
      filingPhone: (r['Phone Number'] || '').trim() || null,
      firstLien: loan1Amt > 0
        ? {
            amount: Math.round(loan1Amt),
            rate: loan1Rate,
            rateType: cleanText(r['1st Mortgage Financing'] || 'Fixed Rate'),
            loanType: cleanText(r['1st Mortgage Loan Type'] || ''),
            termYears: toNum(r['1st Mortgage Term (Years)']) || null,
            lender: cleanText(r['1st Mortgage Lender Name - Current'] || r['1st Mortgage Lender Name - Originated'] || ''),
            lenderType: cleanText(r['1st Mortgage Lender Type'] || ''),
            recordedDate: (r['1st Mortgage Recording Date'] || '').trim() || null,
            maturityDate: (r['1st Mortgage Maturity Date'] || '').trim() || null,
            docNumber: (r['1st Mortgage Doc Number'] || '').trim() || null,
          }
        : null,
      secondLien: loan2Amt > 0
        ? {
            amount: Math.round(loan2Amt),
            rate: loan2Rate,
            rateType: cleanText(r['2nd Mortgage Financing'] || 'Fixed Rate'),
            loanType: cleanText(r['2nd Mortgage Loan Type'] || ''),
            termYears: toNum(r['2nd Mortgage Term (Years)']) || null,
            lender: cleanText(r['2nd Mortgage Lender Name - Current'] || r['2nd Mortgage Lender Name - Originated'] || ''),
            lenderType: cleanText(r['2nd Mortgage Lender Type'] || ''),
            recordedDate: (r['2nd Mortgage Recording Date'] || '').trim() || null,
            maturityDate: (r['2nd Mortgage Maturity Date'] || '').trim() || null,
            docNumber: (r['2nd Mortgage Doc Number'] || '').trim() || null,
          }
        : null,
    });
  }
}

const outPath = path.join(process.cwd(), 'config', 'rescue-dossiers-private.json');
fs.writeFileSync(outPath, JSON.stringify(dossiers, null, 2), 'utf8');
console.log(`Generated ${dossiers.length} private server-only underwriting dossiers -> ${outPath}`);
