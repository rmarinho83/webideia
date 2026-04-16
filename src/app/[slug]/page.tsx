import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCompanyBySlug } from '@/lib/db';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function CompanyLandingPage({ params }: Props) {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) notFound();

  const color = company.primaryColor;

  return (
    <div className="min-h-screen flex flex-col" style={{ '--brand': color } as React.CSSProperties}>
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
              <span className="text-sm font-bold" style={{ color }}>{company.name.charAt(0)}</span>
            </div>
            <span className="font-semibold text-gray-900">{company.name}</span>
          </div>
          <nav className="flex gap-5">
            <Link href={`/${slug}/denunciar`} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              Denunciar
            </Link>
            <Link href={`/${slug}/acompanhar`} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              Acompanhar
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="py-20 px-4 text-white" style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)` }}>
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-green-300 rounded-full"></span>
              Canal Seguro e Confidencial
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">{company.name}</h1>
            {company.description && (
              <p className="text-white/80 text-lg mb-4">{company.description}</p>
            )}
            <p className="text-white/70 mb-10 max-w-xl mx-auto">
              Reporte irregularidades de forma segura, anónima e confidencial.
              Cada denúncia é tratada com seriedade e total discrição.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={`/${slug}/denunciar`}
                className="bg-white font-semibold px-8 py-3 rounded-lg hover:bg-white/90 transition-colors shadow-md"
                style={{ color }}
              >
                Submeter Denúncia
              </Link>
              <Link href={`/${slug}/acompanhar`}
                className="border border-white/40 text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                Acompanhar Denúncia
              </Link>
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-12">Como funciona</h2>
            <div className="grid sm:grid-cols-3 gap-8">
              {[
                { step: '01', title: 'Submeta', desc: 'Preencha o formulário. Pode escolher ser anónimo.' },
                { step: '02', title: 'Guarde o Código', desc: 'Receberá um código único para acompanhar a sua denúncia.' },
                { step: '03', title: 'Acompanhe', desc: 'Consulte o estado e as respostas da equipa responsável.' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="text-center">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                    style={{ backgroundColor: `${color}15` }}>
                    <span className="font-bold text-sm" style={{ color }}>{step}</span>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">{title}</h3>
                  <p className="text-gray-500 text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Guarantees */}
        <section className="py-12 px-4 bg-gray-50">
          <div className="max-w-4xl mx-auto grid sm:grid-cols-4 gap-5">
            {[
              { title: 'Anonimato', desc: 'Identidade protegida.' },
              { title: 'Confidencialidade', desc: 'Máximo sigilo.' },
              { title: 'Proteção', desc: 'Sem retaliações.' },
              { title: 'Transparência', desc: 'Estado em tempo real.' },
            ].map(({ title, desc }) => (
              <div key={title} className="bg-white rounded-xl p-5 border border-gray-100">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                  <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="font-semibold text-gray-800 text-sm mb-1">{title}</p>
                <p className="text-gray-400 text-xs">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200 py-6 px-4 text-center text-xs text-gray-400">
        {company.name} — Canal de Denúncias &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
