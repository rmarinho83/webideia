import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { TrackingForm } from './TrackingForm';

export const metadata: Metadata = { title: 'Acompanhar Denúncia' };

interface Props {
  searchParams: Promise<{ codigo?: string }>;
}

export default async function AcompanharPage({ searchParams }: Props) {
  const { codigo } = await searchParams;

  return (
    <>
      <Header />
      <main className="flex-1 py-16 px-4">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Acompanhar Denúncia</h1>
            <p className="text-gray-500 text-sm">
              Introduza o código que recebeu no momento da submissão da denúncia.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <TrackingForm defaultCode={codigo} />
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Não tem o código?{' '}
              <a href="/denunciar" className="text-blue-600 hover:underline">
                Submeta uma nova denúncia
              </a>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
