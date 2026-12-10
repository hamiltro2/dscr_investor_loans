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

function calcMonthlyPI(principal: number, annualRatePct: number, termYears: number): number {
  if (principal <= 0) return 0;
  const r = (annualRatePct > 0 ? annualRatePct : 6.0) / 100 / 12;
  const n = (termYears > 0 ? termYears : 30) * 12;
  if (r === 0) return Math.round(principal / n);
  return Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
}

function slugifyAddress(street: string, city: string, apn: string, usedSlugs: Set<string>): string {
  if (apn === '5405-021-020') {
    usedSlugs.add('814-kensington');
    return '814-kensington';
  }
  if (apn === '658-113-45') {
    usedSlugs.add('31935-coast-hwy');
    return '31935-coast-hwy';
  }

  const baseRaw = street || `${city}-${apn}`;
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

function formatPhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return raw || 'Not Listed in Filing';
}

function main() {
  const existingPath = path.join(process.cwd(), 'config', 'rescue-leads.json');
  const existingLeads: any[] = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
  const coastSample = existingLeads.find((l) => l.id === '31935-coast-hwy');
  const kensingtonSample = existingLeads.find((l) => l.id === '814-kensington');

  const uploadedDir =
    'C:\\Users\\hamil\\.gemini\\antigravity\\brain\\9e898f82-6574-4b17-bfa6-dbe581b170c1\\.user_uploaded';
  const laRows = readCsvFile(path.join(uploadedDir, 'media_1794283466251_e6ff8130.csv'));
  const rivRows = readCsvFile(path.join(uploadedDir, 'media_1794283466252_3258cc30.csv'));
  const allRows = [...laRows, ...rivRows];

  const usedSlugs = new Set<string>();
  const outputLeads: any[] = [];

  if (coastSample) {
    coastSample.ownerOccupied = false;
    outputLeads.push(coastSample);
  }

  for (const r of allRows) {
    const apn = (r['APN'] || '').trim();
    const propStreet = (r['Property Address'] || r['Mailing Address'] || '').trim();
    const propCity = (r['City'] || r['Mailing City'] || '').trim();
    const propState = (r['State'] || r['Mailing State'] || 'CA').trim();
    const propZip = (r['ZIP Code'] || r['Mailing ZIP Code'] || '').trim();

    // Must run in exact same order as generate-pulltab-csv.ts so every Slug_ID matches 1-to-1!
    const slug = slugifyAddress(propStreet, propCity, apn, usedSlugs);

    if (slug === '814-kensington' && kensingtonSample) {
      kensingtonSample.ownerOccupied = false;
      outputLeads.push(kensingtonSample);
      continue;
    }

    const county = r['County Name'] || 'California';
    const isOwnerOccupied = (r['Owner Occupied Residential'] || '').trim().toLowerCase() === 'yes';
    const recipientName = toTitleCase(r['Owner Name(s) Formatted'] || r['Owner Names'] || 'Property Owner');
    const firstName = (r['Owner 1 First Name'] || '').trim();
    const salutation = firstName || recipientName;

    const mailStreet = (r['Mailing Address'] || propStreet).trim();
    const mailCity = (r['Mailing City'] || propCity).trim();
    const mailState = (r['Mailing State'] || propState).trim();
    const mailZip = (r['Mailing ZIP Code'] || propZip).trim();

    const fullPropAddress = `${propStreet}, ${propCity}, ${propState} ${propZip}`.trim();
    const propShort = propCity ? `${propStreet}, ${propCity}` : propStreet;

    const beds = r['Bedrooms'] || '';
    const baths = r['Bathrooms'] || '';
    const sqFt = parseInt(r['Building / Living Area SF'] || '0', 10) || 0;
    const lotSqFt = parseInt(r['Lot Size SF / Acre'] || '0', 10) || 0;
    const yearBuilt = parseInt(r['Year Built'] || '0', 10) || 0;
    const propType = r['Detailed Property Type'] || 'Residential Property';
    const isMultiUnit = /duplex|triplex|quad|multi|2-4/i.test(propType);

    const firstAmt = Math.round(parseFloat(r['1st Mortgage Loan Amount'] || '0') || 0);
    const secondAmt = Math.round(parseFloat(r['2nd Mortgage Loan Amount'] || '0') || 0);
    const totalDebt = firstAmt + secondAmt;

    const rawFirstRate = parseFloat(r['1st Mortgage Interest Rate'] || '0') || 0;
    const firstRate = rawFirstRate > 0 ? rawFirstRate : 5.75;
    const hasLowFirstRate = rawFirstRate > 0 && rawFirstRate < 5.25;
    const firstTerm = parseInt(r['1st Mortgage Term (Years)'] || '30', 10) || 30;

    const rawSecondRate = parseFloat(r['2nd Mortgage Interest Rate'] || '0') || 0;
    const secondRate = secondAmt > 0 ? (rawSecondRate > 0 ? rawSecondRate : 7.5) : 0;
    const secondTerm = parseInt(r['2nd Mortgage Term (Years)'] || '15', 10) || 15;

    const equityPct = Math.round((parseFloat(r['Equity Percentage'] || '50') || 50) * 100) / 100;
    const ltvPct = Math.round((parseFloat(r['Current LTV'] || String(100 - equityPct)) || (100 - equityPct)) * 100) / 100;

    let estimatedValue = 0;
    if (ltvPct > 0 && totalDebt > 0) {
      estimatedValue = Math.round(totalDebt / (ltvPct / 100) / 1000) * 1000;
    } else {
      const salePrice = parseFloat(r['Sale Price'] || '0') || 0;
      estimatedValue = Math.round((salePrice > totalDebt ? salePrice : totalDebt * 2) / 1000) * 1000;
    }
    const protectedEquity = Math.max(25000, estimatedValue - totalDebt);
    const equityCompact = formatCompactMoney(protectedEquity);
    const equityPctRounded = Math.round(equityPct);

    const annualTaxes = Math.round((parseFloat(r['Current Year Tax Amount'] || '0') || 0) * 100) / 100;
    const taxesDelinquent = (r['Delinquent Taxes'] || '').trim().toLowerCase() === 'yes';
    const taxStatusNote = taxesDelinquent
      ? `Delinquent Installment Cured at Closing${annualTaxes > 0 ? ` ($${annualTaxes.toLocaleString()}/yr Base)` : ''}`
      : `Paid Current${annualTaxes > 0 ? ` ($${annualTaxes.toLocaleString()}/yr)` : ''}`;

    const firstMonthlyPI = calcMonthlyPI(firstAmt, firstRate, firstTerm);
    const secondMonthlyPI = secondAmt > 0 ? calcMonthlyPI(secondAmt, secondRate, secondTerm) : 0;
    const currentCombinedPI = firstMonthlyPI + secondMonthlyPI;

    // Clean, non-hard-lender lien labels
    const firstLienObj = {
      position: '1st Mortgage',
      amount: firstAmt,
      rate: firstRate,
      rateType: `${r['1st Mortgage Financing'] || 'Fixed Rate'} (${firstTerm}-Yr)`,
      originatedLender: `Recorded ${r['1st Mortgage Recording Date'] || 'On File'}`,
      currentLender: 'Existing 1st-Position Mortgage',
      recordedDate: r['1st Mortgage Recording Date'] || 'Recorded',
      maturityDate: r['1st Mortgage Maturity Date'] || '30-Yr Term',
      monthlyPI: firstMonthlyPI,
      verdict: hasLowFirstRate ? 'PROTECT & KEEP INTACT' : 'REVIEW FOR REFINANCE OR CURE',
      verdictColor: hasLowFirstRate ? 'emerald' : 'amber',
      verdictNote: hasLowFirstRate
        ? `Low ${firstRate.toFixed(2)}% rate saves thousands per year—keep this 1st mortgage untouched.`
        : `Review standalone arrears cure vs. full 30-year consolidation.`,
    };

    // Estimate standalone cure / 2nd takeout sizing
    const estArrearsCureBuffer = Math.max(45000, Math.min(125000, Math.round((firstAmt * 0.08) / 5000) * 5000));
    const secondLienObj =
      secondAmt > 0
        ? {
            position: '2nd Mortgage (Cure Target)',
            amount: secondAmt,
            rate: secondRate,
            rateType: r['2nd Mortgage Financing'] || '2nd-Position Lien',
            originatedLender: `Recorded ${r['2nd Mortgage Recording Date'] || 'On File'}`,
            currentLender: 'Existing 2nd-Position Loan',
            recordedDate: r['2nd Mortgage Recording Date'] || 'Recorded',
            maturityDate: r['2nd Mortgage Maturity Date'] || 'Active Lien',
            monthlyPI: secondMonthlyPI,
            verdict: 'TARGET FOR STANDALONE TAKEOUT',
            verdictColor: 'amber',
            verdictNote: 'Pay off or restructure via standalone 2nd-position loan without losing your 1st mortgage.',
          }
        : {
            position: 'Reinstatement & Reserve Target',
            amount: estArrearsCureBuffer,
            rate: 0,
            rateType: `${ltvPct.toFixed(1)}% Combined LTV`,
            originatedLender: 'Recorded Single-Lien Profile',
            currentLender: 'Arrears & Default Reinstatement',
            recordedDate: 'Current Filing',
            maturityDate: 'Cure in 7–10 Days',
            monthlyPI: 0,
            verdict: 'STANDALONE ARREARS CURE',
            verdictColor: 'amber',
            verdictNote: 'Cure all default arrears + optional reserve via a small 2nd-position facility while keeping your 1st loan.',
          };

    // Build Option A & Option B tailored to 1 vs 2 loans and Owner-Occupied vs Non-Owner
    const optALoanAmt =
      secondAmt > 0
        ? Math.round((secondAmt * 1.08 + 15000) / 5000) * 5000
        : estArrearsCureBuffer;
    const optAMonthlyNew = calcMonthlyPI(optALoanAmt, 9.5, 30);
    const optBConsolidatedAmt = Math.round(((totalDebt * 1.05 + 15000)) / 5000) * 5000;
    const optBRate = isOwnerOccupied ? 6.49 : 6.15;
    const optBMonthlyNew = calcMonthlyPI(optBConsolidatedAmt, optBRate, 30);

    const options = [
      {
        id: 'option-a',
        tag: hasLowFirstRate ? `KEEP YOUR ${firstRate.toFixed(2)}% 1ST MORTGAGE` : 'FASTEST 7–10 DAY DEFAULT CURE',
        title:
          secondAmt > 0
            ? 'Standalone 2nd-Position Takeout & Arrears Cure'
            : 'Standalone 2nd-Position Reinstatement & Reserve',
        subtitle:
          secondAmt > 0
            ? `Pay off the $${secondAmt.toLocaleString()} second lien + cure all default arrears while keeping your $${firstAmt.toLocaleString()} first mortgage untouched.`
            : `Cure all Notice of Default arrears${taxesDelinquent ? ' and property taxes' : ''} via a surgical 2nd-position loan—keeping your $${firstAmt.toLocaleString()} first mortgage (${firstRate.toFixed(2)}%) completely intact.`,
        newLoanAmount: optALoanAmt,
        keepsFirstLien: true,
        blendedEffectiveRate: Math.round(((firstAmt * firstRate + optALoanAmt * 9.5) / (firstAmt + optALoanAmt)) * 100) / 100,
        newMonthlyOutOfPocket: firstMonthlyPI,
        newMonthlyWithoutReserve: firstMonthlyPI + optAMonthlyNew,
        reserveAvailable: true,
        reserveMonths: 12,
        closingTimeline: '7–10 Business Days',
        highlights: [
          `Preserves your existing $${firstAmt.toLocaleString()} first mortgage (${firstRate.toFixed(2)}%)${annualTaxes > 0 ? ` and Prop 13 tax base` : ''}`,
          secondAmt > 0
            ? `Pays off the $${secondAmt.toLocaleString()} second mortgage + cures all recorded Notice of Default arrears at closing`
            : `Pays off all recorded Notice of Default reinstatement arrears directly through escrow in 7–10 business days`,
          `Ultra-conservative post-close equity cushion (~${equityCompact} in protected owner equity)`,
          `Optional 12-Month Payment Reserve sets out-of-pocket payments on the new facility to $0/mo for 12 months`,
        ],
      },
      {
        id: 'option-b',
        tag: isOwnerOccupied ? 'FULL 30-YEAR CONSOLIDATION' : 'NO-TAX-RETURN 30-YR DSCR',
        title: isOwnerOccupied
          ? '30-Year Fixed Full Debt Consolidation'
          : '30-Year Fixed DSCR Rental Consolidation',
        subtitle: isOwnerOccupied
          ? `Consolidate $${totalDebt.toLocaleString()} + arrears into one clean 30-year fixed mortgage to stop the default permanently.`
          : `Refinance the entire debt stack into a single 30-year fixed rental loan reviewed strictly on property cash flow—no tax returns required.`,
        newLoanAmount: optBConsolidatedAmt,
        keepsFirstLien: false,
        blendedEffectiveRate: optBRate,
        newMonthlyOutOfPocket: 0,
        newMonthlyWithoutReserve: optBMonthlyNew,
        reserveAvailable: true,
        reserveMonths: 12,
        closingTimeline: '7–10 Business Days',
        highlights: [
          `Pays off your existing ${secondAmt > 0 ? '1st and 2nd mortgages' : 'mortgage'} + all default arrears in one clean closing`,
          isOwnerOccupied
            ? `Flexible equity-backed qualification options tailored around your ${equityPctRounded}% equity position`
            : `Reviewed on property rental income (DSCR) — zero personal tax returns or W-2s required`,
          `Protects your ~${equityCompact} equity from discounted distressed-sale offers`,
          `Optional equity-funded payment reserve for immediate monthly cash-flow breathing room`,
        ],
      },
    ];

    const assetWord = isMultiUnit ? 'building' : isOwnerOccupied ? 'home' : 'property';

    let pullTabHeadline = '';
    let bodyP1 = '';
    let bodyP2 = '';
    let sol1 = '';
    let sol2 = '';

    if (hasLowFirstRate && secondAmt > 0) {
      pullTabHeadline = `${salutation} — Don't Let a Default Cost You ${equityCompact} in ${propCity} Equity (or Your ${firstRate.toFixed(2)}% 1st Loan).`;
      bodyP1 = `Opportunistic cash buyers flood your mailbox the moment a Notice of Default is recorded on ${propStreet}. You didn't build ${equityPctRounded}% equity (~${equityCompact}) in your ${assetWord} to sell at a steep discount—and you shouldn't wipe out your ${firstRate.toFixed(2)}% first mortgage.`;
      bodyP2 = `I personally reviewed your recorded loan profile for ${propShort}. Here is how we can resolve this cleanly:`;
      sol1 = `Keep Your ${firstRate.toFixed(2)}% 1st Loan Untouched: Arrange a standalone 2nd-position takeout in 7–10 business days to cure the default and pay off or restructure the $${secondAmt.toLocaleString()} second lien.`;
      sol2 = isOwnerOccupied
        ? `Flexible Equity Relief: Use a small slice of your existing ${equityPctRounded}% equity to cover arrears and create monthly payment breathing room on your timeline.`
        : `$0 Out-of-Pocket Reserve or 30-Yr DSCR: Structure up to 12 months of equity-funded payment reserves—or consolidate into a 30-year rental loan with no personal tax returns.`;
    } else if (hasLowFirstRate && secondAmt === 0) {
      pullTabHeadline = `${salutation} — Protect Your ${equityCompact} in ${propCity} Equity Without Losing Your ${firstRate.toFixed(2)}% 1st Mortgage.`;
      bodyP1 = `Opportunistic cash buyers send lowball offers the moment a Notice of Default hits ${propStreet}. You didn't build ${equityPctRounded}% equity (~${equityCompact}) in your ${assetWord} to give it away—and you shouldn't have to give up your irreplaceable ${firstRate.toFixed(2)}% first mortgage.`;
      bodyP2 = `I personally reviewed your recorded loan profile for ${propShort} (${ltvPct.toFixed(1)}% LTV). Here are two clean paths forward:`;
      sol1 = `Keep Your ${firstRate.toFixed(2)}% 1st Mortgage Intact: Arrange a standalone 2nd-position reinstatement loan in 7–10 business days to pay off all arrears and stop the default without touching your ${firstRate.toFixed(2)}% rate.`;
      sol2 = isOwnerOccupied
        ? `Equity-Backed Breathing Room: Build payment reserves from a small portion of your existing ${equityPctRounded}% equity so you can stabilize on your own timeline.`
        : `12-Month $0 Out-of-Pocket Reserve: Roll 12 months of payments on the rescue facility into an equity reserve while you lease, stabilize, or refinance.`;
    } else if (!hasLowFirstRate && secondAmt > 0) {
      pullTabHeadline = `${salutation} — Don't Hand Away ${equityCompact} in ${propCity} Equity Over a Solvable Default.`;
      bodyP1 = `Opportunistic buyers try to buy ${propStreet} at a steep discount the moment a Notice of Default is recorded. With ${equityPctRounded}% protected equity (~${equityCompact}) and a ${ltvPct.toFixed(1)}% combined LTV, you have strong options to keep your ${assetWord}.`;
      bodyP2 = `I personally reviewed the two loans recorded on ${propShort}. Here is how we can help stop the default fast:`;
      sol1 = `Stop the Default in 7–10 Business Days: Arrange a standalone 2nd-lien takeout ($${secondAmt.toLocaleString()}) or full consolidation to cure all arrears immediately.`;
      sol2 = isOwnerOccupied
        ? `One Clean Monthly Payment: Consolidate both liens or tap a small slice of your ${equityPctRounded}% equity to create immediate monthly breathing room.`
        : `30-Year DSCR or 12-Month $0 Reserve: Stretch the debt to 30 years based on rental income (no tax returns)—or structure a 12-month $0 out-of-pocket reserve.`;
    } else {
      pullTabHeadline = `${salutation} — You Built ${equityCompact} in Equity at ${propStreet}—Don't Lose It Over a Default.`;
      bodyP1 = `Opportunistic cash buyers flood your mailbox with lowball offers the moment a Notice of Default is filed. With ${equityPctRounded}% equity (~${equityCompact}) and only a ${ltvPct.toFixed(1)}% LTV on ${propShort}, you do not need to sell your ${assetWord} at a discount.`;
      bodyP2 = `I personally reviewed your property's debt and equity profile. Here is how we can resolve this quickly:`;
      sol1 = `Cure the Default in 7–10 Business Days: Arrange a fast reinstatement facility or full refinance to pay off all arrears and stop the foreclosure clock immediately.`;
      sol2 = isOwnerOccupied
        ? `Protect Your Home & Equity: Use a small portion of your ${equityPctRounded}% equity to create monthly payment breathing room on your own timeline.`
        : `No-Tax-Return DSCR or $0 Reserve Option: Refinance into a 30-year rental loan based strictly on property cash flow—or add a 12-month $0 out-of-pocket reserve.`;
    }

    const heroImage =
      estimatedValue >= 1_500_000
        ? '/images/cbs_coastal_equity_saved.jpg'
        : '/images/cbs_equity_protected_advisor.jpg';

    outputLeads.push({
      id: slug,
      ownerOccupied: isOwnerOccupied,
      hasSecondLien: secondAmt > 0,
      heroImage,
      heroCaption: hasLowFirstRate
        ? `Capital Bridge Solutions Private Deal • Stop the Default Without Losing Your ${firstRate.toFixed(2)}% 1st Mortgage`
        : `Capital Bridge Solutions Private Deal • Stop the Default & Protect ~${equityCompact} in Equity`,
      county,
      apn,
      ownerEntity: isOwnerOccupied ? 'Recorded Property Owner' : recipientName,
      ownerPerson: recipientName,
      ownerSalutation: salutation,
      ownerRole: isOwnerOccupied ? 'Homeowner' : 'Property Owner',
      uncoveredEmail: '',
      uncoveredPhone: formatPhone(r['Phone Number'] || ''),
      propertyAddress: fullPropAddress,
      propertyShort: propShort,
      mailingAddress: mailStreet,
      mailingCityStateZip: `${mailCity}, ${mailState} ${mailZip}`,
      propertyType: propType,
      bedsBaths: beds && baths ? `${beds} Bed / ${baths} Bath` : propType,
      sqFt,
      lotSqFt,
      yearBuilt,
      purchaseDate: r['Sale Recording Date'] || 'Recorded',
      purchasePrice: Math.round(parseFloat(r['Sale Price'] || '0') || 0),
      estimatedValue,
      totalDebt,
      protectedEquity,
      equityPercent: equityPct,
      ltvPercent: ltvPct,
      annualTaxes,
      taxesDelinquent,
      taxStatusNote,
      headlineBadge: `${county.toUpperCase()} PRIVATE EQUITY REVIEW`,
      forensicSummary: hasLowFirstRate
        ? `Our property debt and equity review shows ~${equityCompact} in protected equity (${equityPct}% equity / ${ltvPct}% LTV). Your $${firstAmt.toLocaleString()} first mortgage carries a ${firstRate.toFixed(2)}% rate and should be kept intact if possible while curing the default via a surgical 2nd-position solution.`
        : `Our property debt and equity review confirms ~${equityCompact} in protected equity (${equityPct}% equity / ${ltvPct}% LTV). Rather than selling at a distressed discount, your equity cushion supports a fast 7–10 business day reinstatement or 30-year consolidation.`,
      painPointTitle:
        secondAmt > 0
          ? `$${secondAmt.toLocaleString()} 2nd-Position Lien & Default Pressure Behind $${firstAmt.toLocaleString()} 1st Mortgage`
          : `Notice of Default Arrears on Low-${ltvPct}% LTV Property With ~${equityCompact} Protected Equity`,
      currentMonthlyCombinedPI: currentCombinedPI,
      firstLien: firstLienObj,
      secondLien: secondLienObj,
      options,
      letterDate: 'November 2026',
      letterSubject: pullTabHeadline,
      letterParagraphs: [bodyP1, bodyP2],
      letterBullets: [],
      letterSolutionIntro: '',
      letterSolutions: [sol1, sol2],
      letterClosing:
        'Scan your private QR code below to review your custom numbers confidentially (no login or credit pull), or call/email me directly.',
      letterPs: '',
    });
  }

  fs.writeFileSync(existingPath, JSON.stringify(outputLeads, null, 2), 'utf8');
  console.log(`✅ Wrote ${outputLeads.length} total live Private Deal records to ${existingPath}`);
}

main();
