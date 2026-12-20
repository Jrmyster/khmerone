import { notFound } from 'next/navigation';
import rows from '@/data/life.json';
import { LifePage } from '@/components/life/Hub';
import '../everyday.css';
type Route = { params: Promise<{ id: string }> };
export function generateStaticParams() {
  return rows.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Route) {
  const { id } = await params,
    row = rows.find((x) => x.id === id);
  return row
    ? {
        title: row.title.en + ' | Khmer One',
        description: row.summary.en,
        alternates: { canonical: '/everyday/' + id },
      }
    : {};
}
export default async function Page({ params }: Route) {
  const { id } = await params;
  if (!rows.some((r) => r.id === id)) notFound();
  return <LifePage id={id} />;
}
