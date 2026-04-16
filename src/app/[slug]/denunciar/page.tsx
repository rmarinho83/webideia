import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCompanyBySlug } from '@/lib/db';
import { ComplaintForm } from './ComplaintForm';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  return { title: company ? `Denunciar — ${company.name}` : 'Denunciar' };
}

export default async function DenunciarPage({ params }: Props) {
  const { slug } = await params;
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
          <Link href={`/${slug}/acompanhar`}
            className="text-sm text-gray-500 hover:text-gray-800 transition-colors">
            Acompanhar →
          </Link>
        </div>
      </header>

      <main className="flex-1 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Submeter Denúncia</h1>
            <p className="text-gray-500">
              Campos marcados com <span className="text-red-500">*</span> são obrigatórios.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8 flex gap-3">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-0.5">A sua privacidade está protegida</p>
              <p>Os dados submetidos são tratados de forma confidencial e não partilhados sem consentimento.</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <ComplaintForm
              companyId={company.id}
              companySlug={company.slug}
              primaryColor={company.primaryColor}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
