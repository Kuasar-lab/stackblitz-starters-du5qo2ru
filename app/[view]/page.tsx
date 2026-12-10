import { notFound } from 'next/navigation';
import { CRMApp } from '../CRMApp';

const allowedViews = [
  'musteriler',
  'policeler',
  'tahsilat',
  'teklifler',
  'ajanda',
  'arsiv',
  'raporlar',
] as const;

export default async function ViewPage({
  params,
}: {
  params: Promise<{ view: string }>;
}) {
  const { view } = await params;
  if (!allowedViews.includes(view as (typeof allowedViews)[number])) {
    notFound();
  }
  return <CRMApp view={view as any} />;
}
