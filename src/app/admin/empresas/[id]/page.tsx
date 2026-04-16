import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { getCompanyById, getComplaintsByCompany, getCompanyStats } from '@/lib/db';
import { adminLogout } from '@/lib/actions';
import { StatusBadge } from '@/components/StatusBadge';
import { CATEGORY_LABELS, STATUS_LABELS, type ComplaintStatus, type ComplaintCategory } from '@/types';

export const metadata: Metadata = { title: 'Empresa — Denúncias' };
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string; category?: string; search?: string }>;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('pt-PT', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default async function EmpresaPage({ params, searchParams }: Props) {
  const session = await requireAdmin();
  const { id } = await params;

  // Company admin can only access their own company
  if (session.role === 'company_admin' && session.companyId !== id) {
    redirect(`/admin/empresas/${session.companyId}`);
  }

  const company = await getCompanyById(id);
  if (!company) notFound();

  const { status, category, search } = await searchParams;
  const [complaints, stats] = await Promise.all([
    getComplaintsByCompany(id, {
      status: status || undefined,
      category: category || undefined,
      search: search || undefined,
    }),
    getCompanyStats(id),
  ]);

  const pending  = stats.byStatus.find(s => s.status === 'pending')?.count ?? 0;
  const resolved = stats.byStatus.find(s => s.status === 'resolved')?.count ?? 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {session.role === 'super_admin' && (
              <Link href="/admin" className="text-gray-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
            )}
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${company.primaryColor}40` }}>
              <span className="text-xs font-bold" style={{ color: company.primaryColor }}>
                {company.name.charAt(0)}
              </span>
            </div>
            <span className="font-semibold">{company.name}</span>
            <span className="text-gray-500 text-sm font-mono hidden sm:block">/{company.slug}</span>
          </div>
          <div className="flex items-center gap-4">
            {session.role === 'super_admin' && (
              <Link href={`/admin/empresas/${id}/editar`}
                className="text-sm text-gray-400 hover:text-white transition-colors hidden sm:block">
                Configurações
              </Link>
            )}
            <Link href={`/${company.slug}`} target="_blank"
              className="text-sm text-gray-400 hover:text-white transition-colors hidden sm:block">
              Ver canal →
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
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total',      value: stats.total,       color: 'text-gray-800' },
            { label: '30 dias',    value: stats.recentCount, color: 'text-blue-700' },
            { label: 'Pendentes',  value: pending,           color: 'text-yellow-700' },
            { label: 'Resolvidas', value: resolved,          color: 'text-green-700' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{label}</p>
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <form method="GET" className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-40">
            <label className="block text-xs text-gray-500 mb-1">Pesquisar</label>
            <input type="text" name="search" defaultValue={search}
              placeholder="Título, descrição, código..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="min-w-36">
            <label className="block text-xs text-gray-500 mb-1">Estado</label>
            <select name="status" defaultValue={status || ''}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todos</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="min-w-40">
            <label className="block text-xs text-gray-500 mb-1">Categoria</label>
            <select name="category" defaultValue={category || ''}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todas</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <button type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            Filtrar
          </button>
          {(status || category || search) && (
            <Link href={`/admin/empresas/${id}`} className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2">
              Limpar
            </Link>
          )}
        </form>

        {/* Complaints table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">
              Denúncias <span className="text-gray-400 font-normal text-sm">({complaints.length})</span>
            </h2>
          </div>

          {complaints.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p>Nenhuma denúncia encontrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Código</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Título</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Categoria</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Estado</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Data</th>
                    <th className="px-6 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">{c.trackingCode}</td>
                      <td className="px-6 py-4 font-medium text-gray-900 max-w-xs truncate">
                        {c.title}
                        {c.isAnonymous && (
                          <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">Anónimo</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {CATEGORY_LABELS[c.category as ComplaintCategory]}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={c.status as ComplaintStatus} />
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">{formatDate(c.createdAt)}</td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/empresas/${id}/denuncias/${c.id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs">
                          Ver detalhes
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
