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

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toTitleCase(str: string): string {
  if (!str) return '';
  return str
    .replace(/\b(\d+)(St|Nd|Rd|Th)\b/g, (_, num, suf) => `${num}${suf.toLowerCase()}`)
    .replace(/\bLlc\b/gi, 'LLC')
    .replace(/\bLp\b/gi, 'LP')
    .replace(/\bInc\b/gi, 'Inc.')
    .replace(/\bTr\b/gi, 'Trust');
}

function formatCompactMoney(amount: number): string {
  if (!isFinite(amount) || amount <= 0) return '$100K+';
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `$${Math.round(amount / 1000).toLocaleString()}K`;
}

function slugifyAddress(street: string, city: string, apn: string, usedSlugs: Set<string>): string {
  // Preserve custom live sample slugs
  if (apn === '5405-021-020') {
    usedSlugs.add('814-kensington');
    return '814-kensington';
  }
  if (apn === '658-113-45') {
    usedSlugs.add('31935-coast-hwy');
    return '31935-coast-hwy';
  }

  const baseRaw = street || `${city}-${apn}`;
  // Strip unit/apt suffixes for cleaner short URLs unless needed for uniqueness
  const cleanedStreet = baseRaw.replace(/\b(apt|unit|ste|suite|#)\s*[a-z0-9-]+$/i, '').trim();
  let baseSlug = cleanedStreet
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!baseSlug) {
    baseSlug = apn.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  let candidate = baseSlug;
  if (usedSlugs.has(candidate)) {
    const citySlug = city.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    candidate = citySlug ? `${baseSlug}-${citySlug}` : `${baseSlug}-2`;
  }
  let counter = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter++;
  }
  usedSlugs.add(candidate);
  return candidate;
}

function main() {
  const uploadedDir =
    'C:\\Users\\hamil\\.gemini\\antigravity\\brain\\9e898f82-6574-4b17-bfa6-dbe581b170c1\\.user_uploaded';
  const laPath = path.join(uploadedDir, 'media_1794283466251_e6ff8130.csv');
  const rivPath = path.join(uploadedDir, 'media_1794283466252_3258cc30.csv');

  const laRows = readCsvFile(laPath);
  const rivRows = readCsvFile(rivPath);
  const allRows = [...laRows, ...rivRows];

  const usedSlugs = new Set<string>();

  const outputHeaders = [
    'Batch_County',
    'Slug_ID',
    'APN',
    'Owner_Occupied',
    'Recipient_Name',
    'Salutation',
    'Mail_Street',
    'Mail_City',
    'Mail_State',
    'Mail_ZIP',
    'Subject_Property',
    'Subject_City',
    'Stat1_Label',
    'Stat1_Value',
    'Stat2_Label',
    'Stat2_Value',
    'Stat3_Label',
    'Stat3_Value',
    'PullTab_Headline',
    'Body_Paragraph_1',
    'Body_Paragraph_2',
    'Option_1_Bullet',
    'Option_2_Bullet',
    'Closing_Line',
    'Signer_Name',
    'Signer_Title',
    'Signer_Company_NMLS',
    'Signer_Contact',
    'QR_Badge',
    'QR_URL',
    'Short_URL',
  ];

  const csvLines: string[] = [outputHeaders.join(',')];

  for (const r of allRows) {
    const county = r['County Name'] || '';
    const apn = r['APN'] || '';
    const ownerOccRaw = (r['Owner Occupied Residential'] || '').trim();
    const isOwnerOccupied = ownerOccRaw.toLowerCase() === 'yes';

    const recipientName = toTitleCase(r['Owner Name(s) Formatted'] || r['Owner Names'] || 'Property Owner');
    const firstName = (r['Owner 1 First Name'] || '').trim();
    const salutation = firstName ? firstName : recipientName;
    const headlineName = firstName ? firstName : recipientName;

    const propStreet = (r['Property Address'] || r['Mailing Address'] || '').trim();
    const propCity = (r['City'] || r['Mailing City'] || '').trim();
    const propState = (r['State'] || r['Mailing State'] || 'CA').trim();
    const propZip = (r['ZIP Code'] || r['Mailing ZIP Code'] || '').trim();

    const mailStreet = (r['Mailing Address'] || propStreet).trim();
    const mailCity = (r['Mailing City'] || propCity).trim();
    const mailState = (r['Mailing State'] || propState).trim();
    const mailZip = (r['Mailing ZIP Code'] || propZip).trim();

    const subjectProperty = propCity ? `${propStreet}, ${propCity}` : propStreet;

    const slug = slugifyAddress(propStreet, propCity, apn, usedSlugs);
    const qrUrl = `https://www.capitalbridgesolutions.com/rescue/${slug}?scan=1`;
    const shortUrl = `capitalbridgesolutions.com/rescue/${slug}`;

    const firstAmt = parseFloat(r['1st Mortgage Loan Amount'] || '0') || 0;
    const secondAmt = parseFloat(r['2nd Mortgage Loan Amount'] || '0') || 0;
    const totalDebt = firstAmt + secondAmt;

    const firstRate = parseFloat(r['1st Mortgage Interest Rate'] || '0') || 0;
    const hasLowFirstRate = firstRate > 0 && firstRate < 5.25;

    const equityPctRaw = parseFloat(r['Equity Percentage'] || '0') || 0;
    const ltvPctRaw = parseFloat(r['Current LTV'] || '0') || Math.max(0, 100 - equityPctRaw);
    const equityPctRounded = Math.round(equityPctRaw);
    const ltvPctDisplay = ltvPctRaw.toFixed(1);

    // Estimate property value & dollar equity from totalDebt and LTV
    let estValue = 0;
    if (ltvPctRaw > 0 && totalDebt > 0) {
      estValue = totalDebt / (ltvPctRaw / 100);
    } else {
      const salePrice = parseFloat(r['Sale Price'] || '0') || 0;
      estValue = salePrice > totalDebt ? salePrice : totalDebt * 2;
    }
    const protectedEquity = Math.max(0, estValue - totalDebt);
    const equityCompact = formatCompactMoney(protectedEquity);

    const stat1Label = 'PROTECTED EQUITY';
    const stat1Value = `${equityCompact} (${equityPctRounded}%)`;

    let stat2Label = '1ST MORTGAGE';
    let stat2Value = firstAmt > 0 ? `$${Math.round(firstAmt).toLocaleString()}` : 'Recorded 1st';
    if (hasLowFirstRate) {
      stat2Label = '1ST LIEN (KEEP)';
      stat2Value = `${firstRate.toFixed(2)}% Fixed`;
    } else if (firstRate > 0) {
      stat2Label = '1ST MORTGAGE';
      stat2Value = `${firstRate.toFixed(2)}%`;
    }

    const hasSecond = secondAmt > 0;
    const stat3Label = hasSecond ? '2ND LIEN TARGET' : 'COMBINED LTV';
    const stat3Value = hasSecond ? `$${Math.round(secondAmt).toLocaleString()}` : `${ltvPctDisplay}% LTV`;

    const propTypeRaw = (r['Detailed Property Type'] || '').toLowerCase();
    const isMultiUnit =
      propTypeRaw.includes('duplex') ||
      propTypeRaw.includes('triplex') ||
      propTypeRaw.includes('quad') ||
      propTypeRaw.includes('multi') ||
      propTypeRaw.includes('2-4');

    const assetWord = isMultiUnit ? 'building' : isOwnerOccupied ? 'home' : 'property';

    let pullTabHeadline = '';
    let bodyP1 = '';
    let bodyP2 = '';
    let option1 = '';
    let option2 = '';

    if (hasLowFirstRate && hasSecond) {
      pullTabHeadline = `${headlineName} — Don't Let a Default Cost You ${equityCompact} in ${propCity} Equity (or Your ${firstRate.toFixed(2)}% 1st Loan).`;
      bodyP1 = `Opportunistic cash buyers flood your mailbox the moment a Notice of Default is recorded on ${propStreet}. You didn't build ${equityPctRounded}% equity (~${equityCompact}) in your ${assetWord} to sell at a steep discount—and you shouldn't wipe out your ${firstRate.toFixed(2)}% first mortgage.`;
      bodyP2 = `I personally reviewed your recorded loan profile for ${subjectProperty}. Here is how we can resolve this cleanly:`;
      option1 = `Keep Your ${firstRate.toFixed(2)}% 1st Loan Untouched: Arrange a standalone 2nd-position takeout in 7–10 business days to cure the default and pay off or restructure the $${Math.round(secondAmt).toLocaleString()} second lien.`;
      option2 = isOwnerOccupied
        ? `Flexible Equity Relief: Use a small slice of your existing ${equityPctRounded}% equity to cover arrears and create monthly payment breathing room on your timeline.`
        : `$0 Out-of-Pocket Reserve or 30-Yr DSCR: Structure up to 12 months of equity-funded payment reserves—or consolidate into a 30-year rental loan with no personal tax returns.`;
    } else if (hasLowFirstRate && !hasSecond) {
      pullTabHeadline = `${headlineName} — Protect Your ${equityCompact} in ${propCity} Equity Without Losing Your ${firstRate.toFixed(2)}% 1st Mortgage.`;
      bodyP1 = `Opportunistic cash buyers send lowball offers the moment a Notice of Default hits ${propStreet}. You didn't build ${equityPctRounded}% equity (~${equityCompact}) in your ${assetWord} to give it away—and you shouldn't have to give up your irreplaceable ${firstRate.toFixed(2)}% first mortgage.`;
      bodyP2 = `I personally reviewed your recorded loan profile for ${subjectProperty} (${ltvPctDisplay}% LTV). Here are two clean paths forward:`;
      option1 = `Keep Your ${firstRate.toFixed(2)}% 1st Mortgage Intact: Arrange a standalone 2nd-position reinstatement loan in 7–10 business days to pay off all arrears and stop the default without touching your ${firstRate.toFixed(2)}% rate.`;
      option2 = isOwnerOccupied
        ? `Equity-Backed Breathing Room: Build payment reserves from a small portion of your existing ${equityPctRounded}% equity so you can stabilize on your own timeline.`
        : `12-Month $0 Out-of-Pocket Reserve: Roll 12 months of payments on the rescue facility into an equity reserve while you lease, stabilize, or refinance.`;
    } else if (!hasLowFirstRate && hasSecond) {
      pullTabHeadline = `${headlineName} — Don't Hand Away ${equityCompact} in ${propCity} Equity Over a Solvable Default.`;
      bodyP1 = `Opportunistic buyers try to buy ${propStreet} at a steep discount the moment a Notice of Default is recorded. With ${equityPctRounded}% protected equity (~${equityCompact}) and a ${ltvPctDisplay}% combined LTV, you have strong options to keep your ${assetWord}.`;
      bodyP2 = `I personally reviewed the two loans recorded on ${subjectProperty}. Here is how we can help stop the default fast:`;
      option1 = `Stop the Default in 7–10 Business Days: Arrange a standalone 2nd-lien takeout ($${Math.round(secondAmt).toLocaleString()}) or full consolidation to cure all arrears immediately.`;
      option2 = isOwnerOccupied
        ? `One Clean Monthly Payment: Consolidate both liens or tap a small slice of your ${equityPctRounded}% equity to create immediate monthly breathing room.`
        : `30-Year DSCR or 12-Month $0 Reserve: Stretch the debt to 30 years based on rental income (no tax returns)—or structure a 12-month $0 out-of-pocket reserve.`;
    } else {
      pullTabHeadline = `${headlineName} — You Built ${equityCompact} in Equity at ${propStreet}—Don't Lose It Over a Default.`;
      bodyP1 = `Opportunistic cash buyers flood your mailbox with lowball offers the moment a Notice of Default is filed. With ${equityPctRounded}% equity (~${equityCompact}) and only a ${ltvPctDisplay}% LTV on ${subjectProperty}, you do not need to sell your ${assetWord} at a discount.`;
      bodyP2 = `I personally reviewed your property's debt and equity profile. Here is how we can resolve this quickly:`;
      option1 = `Cure the Default in 7–10 Business Days: Arrange a fast reinstatement facility or full refinance to pay off all arrears and stop the foreclosure clock immediately.`;
      option2 = isOwnerOccupied
        ? `Protect Your Home & Equity: Use a small portion of your ${equityPctRounded}% equity to create monthly payment breathing room on your own timeline.`
        : `No-Tax-Return DSCR or $0 Reserve Option: Refinance into a 30-year rental loan based strictly on property cash flow—or add a 12-month $0 out-of-pocket reserve.`;
    }

    const closingLine =
      'Scan your private QR code below to review your custom numbers confidentially (no login or credit pull), or call/email me directly.';

    const rowOut = [
      county,
      slug,
      apn,
      isOwnerOccupied ? 'Yes' : 'No',
      recipientName,
      salutation,
      mailStreet,
      mailCity,
      mailState,
      mailZip,
      subjectProperty,
      propCity,
      stat1Label,
      stat1Value,
      stat2Label,
      stat2Value,
      stat3Label,
      stat3Value,
      pullTabHeadline,
      bodyP1,
      bodyP2,
      option1,
      option2,
      closingLine,
      'Erol Senel',
      'Mortgage Broker',
      'Capital Bridge Solutions • NMLS #252085',
      '(949) 339-3555 • info@capitalbridgesolutions.com',
      'PRIVATE DEAL',
      qrUrl,
      shortUrl,
    ].map(escapeCsvCell);

    csvLines.push(rowOut.join(','));
  }

  const outDir = path.join(process.cwd(), 'exports');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  const outPath = path.join(outDir, 'LA_Riverside_PullTab_Master_958.csv');
  fs.writeFileSync(outPath, '\uFEFF' + csvLines.join('\r\n'), 'utf8');

  console.log(`✅ Generated ${allRows.length} rows (${laRows.length} LA + ${rivRows.length} Riverside)`);
  console.log(`📄 Saved to: ${outPath}`);
}

main();
