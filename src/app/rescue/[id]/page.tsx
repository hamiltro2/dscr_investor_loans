import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import RescueClientPage, { RescueLead } from './RescueClientPage';

export const metadata: Metadata = {
  title: 'Confidential Private Deal Review | Capital Bridge Solutions',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

let cachedLeads: RescueLead[] | null = null;

function getLeads(): RescueLead[] {
  if (cachedLeads && process.env.NODE_ENV === 'production') {
    return cachedLeads;
  }
  const rescuePath = path.join(process.cwd(), 'config', 'rescue-leads.json');
  if (!fs.existsSync(rescuePath)) {
    return [];
  }
  try {
    cachedLeads = JSON.parse(fs.readFileSync(rescuePath, 'utf8'));
    return cachedLeads || [];
  } catch (err) {
    console.error('Error parsing rescue-leads.json:', err);
    return [];
  }
}

export default async function RescuePage({ params }: PageProps) {
  const { id } = await params;
  const leads = getLeads();
  if (leads.length === 0) {
    return notFound();
  }

  const normalizedId = decodeURIComponent(id).trim().toLowerCase();
  const strippedApnQuery = normalizedId.replace(/[^a-z0-9]/g, '');

  // 1. Exact case-insensitive slug match
  let lead = leads.find((l) => l.id.toLowerCase() === normalizedId);

  // 2. APN match (if someone visits /rescue/5405-021-020)
  if (!lead && strippedApnQuery.length >= 6) {
    lead = leads.find(
      (l) => l.apn.toLowerCase().replace(/[^a-z0-9]/g, '') === strippedApnQuery
    );
  }

  // 3. Fuzzy street prefix/contains match (if someone types /rescue/814-e-kensington-rd)
  if (!lead) {
    lead = leads.find(
      (l) =>
        normalizedId.startsWith(l.id.toLowerCase()) ||
        l.id.toLowerCase().startsWith(normalizedId)
    );
  }

  if (!lead) {
    return notFound();
  }

  // Only pass the 2 sample leads for ?partner=1 switcher (keeps HTML small & private)
  const sampleLeads = leads.filter(
    (l) => l.id === '31935-coast-hwy' || l.id === '814-kensington'
  );

  return <RescueClientPage lead={lead} allLeads={sampleLeads} />;
}
