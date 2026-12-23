import { permanentRedirect } from 'next/navigation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LegacyAuditRedirectPage({ params }: PageProps) {
  const { id } = await params;
  permanentRedirect(`/deals/${encodeURIComponent(id)}`);
}
