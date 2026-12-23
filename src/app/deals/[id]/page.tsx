import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AuditClientPage from '@/app/audits/[id]/AuditClientPage';
import { getPublicAuditLeadById } from '@/lib/listingAuditEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const lead = await getPublicAuditLeadById(id);
  if (!lead) {
    return {
      title: '5.99% DSCR Investor Financing Sheet — Capital Bridge Solutions',
      robots: { index: false, follow: false },
    };
  }
  const street = lead.address.split(',')[0].trim();
  return {
    title: `5.99% DSCR Investor Financing Sheet — ${street} | Capital Bridge Solutions`,
    description: `No-tax-return DSCR investor loan breakdown for ${lead.address} (${lead.market}). Rates starting at 5.99%, 50+ lenders shopped, NMLS #252085.`,
    robots: { index: false, follow: false },
  };
}

export default async function DealFinancingSheetPage({ params }: PageProps) {
  const { id } = await params;
  const lead = await getPublicAuditLeadById(id);

  if (!lead) {
    return notFound();
  }

  return <AuditClientPage lead={lead} />;
}
