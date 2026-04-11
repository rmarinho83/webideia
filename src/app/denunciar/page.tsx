import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { ComplaintForm } from './ComplaintForm';

export const metadata: Metadata = { title: 'Submeter Denúncia' };

export default function DenunciarPage() {
  return (
    <>
      <Header />
      <main className="flex-1 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Submeter Denúncia</h1>
            <p className="text-gray-500">
              Preencha o formulário com o máximo de detalhe possível. Todos os campos marcados com{' '}
              <span className="text-red-500">*</span> são obrigatórios.
            </p>
          </div>

          {/* Privacy notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8 flex gap-3">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-0.5">A sua privacidade está protegida</p>
              <p>
                Os dados submetidos são tratados de forma confidencial. Não partilhamos informações
                pessoais sem o seu consentimento expresso, exceto quando exigido por lei.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <ComplaintForm />
          </div>
        </div>
      </main>
    </>
  );
}
