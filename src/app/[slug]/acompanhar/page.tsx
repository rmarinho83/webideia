import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCompanyBySlug } from '@/lib/db';
import { TrackingForm } from './TrackingForm';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ codigo?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  return { title: company ? `Acompanhar — ${company.name}` : 'Acompanhar' };
}

export default async function AcompanharPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { codigo } = await searchParams;
  const company = await getCompanyBySlug(slug);
  if (!company) notFound();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href={`/${slug}`} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${company.primaryColor}20` }}>
              <span className="text-sm font-bold" style={{ color: company.primaryColor }}>
                {company.name.charAt(0)}
              </span>
            </div>
            <span className="font-semibold text-gray-900">{company.name}</span>
          </Link>
          <Link href={`/${slug}/denunciar`}
            className="text-sm text-gray-500 hover:text-gray-800 transition-colors">
            Denunciar →
          </Link>
        </div>
      </header>

      <main className="flex-1 py-16 px-4">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: `${company.primaryColor}15` }}>
              <svg className="w-8 h-8" style={{ color: company.primaryColor }}
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Acompanhar Denúncia</h1>
            <p className="text-gray-500 text-sm">
              Introduza o código que recebeu ao submeter a denúncia.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <TrackingForm
              companyId={company.id}
              companySlug={company.slug}
              defaultCode={codigo}
              primaryColor={company.primaryColor}
            />
          </div>

          <p className="text-center text-sm text-gray-400 mt-6">
            Não tem código?{' '}
            <Link href={`/${slug}/denunciar`} className="hover:underline"
              style={{ color: company.primaryColor }}>
              Submeta uma nova denúncia
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
