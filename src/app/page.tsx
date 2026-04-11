import Link from 'next/link';
import { Header } from '@/components/Header';

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-20 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-blue-600/50 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>
              Canal Seguro e Confidencial
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Canal de Denúncias
            </h1>
            <p className="text-lg text-blue-100 mb-10 leading-relaxed max-w-2xl mx-auto">
              Reporte irregularidades de forma segura, anónima e confidencial.
              Cada denúncia é tratada com seriedade e total discrição.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/denunciar"
                className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors shadow-md"
              >
                Submeter Denúncia
              </Link>
              <Link
                href="/acompanhar"
                className="border border-white/40 text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                Acompanhar Denúncia
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-12">Como funciona</h2>
            <div className="grid sm:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Submeta a Denúncia',
                  desc: 'Preencha o formulário com os detalhes da situação. Pode escolher ser anónimo.',
                },
                {
                  step: '02',
                  title: 'Registe o Código',
                  desc: 'Receberá um código único para acompanhar o estado da sua denúncia a qualquer momento.',
                },
                {
                  step: '03',
                  title: 'Acompanhe o Processo',
                  desc: 'A denúncia será analisada e poderá verificar as atualizações do estado em tempo real.',
                },
              ].map(({ step, title, desc }) => (
                <div key={step} className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-blue-700 font-bold text-sm">{step}</span>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">{title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Guarantees */}
        <section className="bg-white border-t border-gray-200 py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-12">As nossas garantias</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Anonimato', desc: 'A sua identidade é protegida. Pode reportar sem se identificar.' },
                { title: 'Confidencialidade', desc: 'Toda a informação é tratada com o máximo sigilo.' },
                { title: 'Proteção', desc: 'Protegemos denunciantes de retaliações conforme a lei.' },
                { title: 'Transparência', desc: 'Acompanhe o estado da sua denúncia em tempo real.' },
              ].map(({ title, desc }) => (
                <div key={title} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                    <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1">{title}</h3>
                  <p className="text-gray-500 text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
              Tipos de denúncias aceites
            </h2>
            <p className="text-center text-gray-500 mb-10 text-sm">
              Reporte qualquer uma das seguintes situações
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                'Corrupção', 'Fraude', 'Assédio', 'Discriminação',
                'Violação de Dados', 'Irregularidade Ambiental',
                'Irregularidade Financeira', 'Segurança no Trabalho', 'Outros',
              ].map((cat) => (
                <span
                  key={cat}
                  className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-medium shadow-sm"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200 py-8 px-4 text-center text-sm text-gray-400">
        <p>Canal de Denúncias &copy; {new Date().getFullYear()} &mdash; Confidencial e Seguro</p>
        <p className="mt-1">Para emergências ou crimes em curso, contacte as autoridades competentes.</p>
      </footer>
    </>
  );
}
