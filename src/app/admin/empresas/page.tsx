import type { Metadata } from 'next';
import Link from 'next/link';
import { requireSuperAdmin } from '@/lib/auth';
import { getAllCompanies } from '@/lib/db';
import { adminLogout } from '@/lib/actions';

export const metadata: Metadata = { title: 'Gerir Empresas' };
export const dynamic = 'force-dynamic';

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default async function EmpresasPage() {
  await requireSuperAdmin();
  const companies = await getAllCompanies();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-gray-400 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <span className="font-semibold">Gerir Empresas</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin/empresas/nova"
              className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors">
              + Nova Empresa
            </Link>
            <form action={adminLogout}>
              <button type="submit" className="text-sm text-gray-400 hover:text-white transition-colors">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">
              Empresas <span className="text-gray-400 font-normal text-sm">({companies.length})</span>
            </h2>
          </div>

          {companies.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="mb-4">Nenhuma empresa registada</p>
              <Link href="/admin/empresas/nova"
                className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                Criar primeira empresa
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Empresa</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Identificador</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Estado</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Criada</th>
                    <th className="px-6 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {companies.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${c.primaryColor}20` }}>
                            <span className="text-xs font-bold" style={{ color: c.primaryColor }}>
                              {c.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{c.name}</p>
                            {c.description && (
                              <p className="text-xs text-gray-400 max-w-xs truncate">{c.description}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">{c.slug}</td>
                      <td className="px-6 py-4">
                        {c.isActive ? (
                          <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>Ativa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                            Inativa
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">{formatDate(c.createdAt)}</td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/admin/empresas/${c.id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs mr-3">
                          Gerir
                        </Link>
                        <Link href={`/${c.slug}`} target="_blank"
                          className="text-gray-400 hover:text-gray-600 text-xs">
                          Ver canal →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
