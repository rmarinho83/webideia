import Link from 'next/link';
import { getAllCompanies } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const companies = await getAllCompanies();
  const active = companies.filter((c) => c.isActive);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-700 to-blue-900 flex flex-col">
      <header className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <span className="text-white font-semibold text-lg">Canal de Denúncias</span>
        </div>
        <Link href="/admin/login" className="text-blue-200 hover:text-white text-sm transition-colors">
          Administração →
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            Plataforma Multi-Empresa
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            Selecione a sua organização
          </h1>
          <p className="text-blue-200 text-lg max-w-xl mx-auto">
            Escolha a empresa ou instituição para submeter ou acompanhar uma denúncia.
          </p>
        </div>

        {active.length === 0 ? (
          <div className="bg-white/10 rounded-2xl p-10 text-center text-blue-200 max-w-sm">
            <p className="text-lg font-medium mb-2">Sem canais disponíveis</p>
            <p className="text-sm">Contacte o administrador da plataforma.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl w-full">
            {active.map((company) => (
              <Link
                key={company.id}
                href={`/${company.slug}`}
                className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${company.primaryColor}20` }}
                >
                  <span
                    className="text-lg font-bold"
                    style={{ color: company.primaryColor }}
                  >
                    {company.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <h2 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {company.name}
                </h2>
                {company.description && (
                  <p className="text-gray-500 text-sm line-clamp-2">{company.description}</p>
                )}
                <p className="text-xs text-gray-400 mt-3 font-medium">
                  {company.slug} →
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="text-center text-blue-300/60 text-xs py-6">
        Canal de Denúncias &copy; {new Date().getFullYear()} — Confidencial e Seguro
      </footer>
    </div>
  );
}
