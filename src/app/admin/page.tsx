import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { isAuthenticated } from '@/lib/auth';
import { getAllComplaints, getStats } from '@/lib/db';
import { adminLogout } from '@/lib/actions';
import { StatusBadge } from '@/components/StatusBadge';
import { CATEGORY_LABELS, STATUS_LABELS, type ComplaintStatus, type ComplaintCategory } from '@/types';

export const metadata: Metadata = { title: 'Painel Admin' };

interface Props {
  searchParams: Promise<{ status?: string; category?: string; search?: string }>;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-PT', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default async function AdminPage({ searchParams }: Props) {
  if (!(await isAuthenticated())) redirect('/admin/login');

  const { status, category, search } = await searchParams;
  const complaints = getAllComplaints({
    status: status || undefined,
    category: category || undefined,
    search: search || undefined,
  });
  const stats = getStats();

  const statCards = [
    { label: 'Total', value: stats.total, color: 'text-gray-800' },
    { label: 'Últimos 30 dias', value: stats.recentCount, color: 'text-blue-700' },
    { label: 'Pendentes', value: stats.byStatus.find(s => s.status === 'pending')?.count ?? 0, color: 'text-yellow-700' },
    { label: 'Em Investigação', value: stats.byStatus.find(s => s.status === 'investigating')?.count ?? 0, color: 'text-purple-700' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin header */}
      <header className="bg-gray-900 text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <span className="font-semibold">Canal de Denúncias — Administração</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors">
              Ver site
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
          {statCards.map(({ label, value, color }) => (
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
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Título, descrição, código..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="min-w-36">
            <label className="block text-xs text-gray-500 mb-1">Estado</label>
            <select
              name="status"
              defaultValue={status || ''}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="min-w-40">
            <label className="block text-xs text-gray-500 mb-1">Categoria</label>
            <select
              name="category"
              defaultValue={category || ''}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Filtrar
          </button>
          {(status || category || search) && (
            <Link
              href="/admin"
              className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2"
            >
              Limpar
            </Link>
          )}
        </form>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">
              Denúncias{' '}
              <span className="text-gray-400 font-normal text-sm">({complaints.length})</span>
            </h2>
          </div>

          {complaints.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <p>Nenhuma denúncia encontrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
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
                          href={`/admin/denuncias/${c.id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs"
                        >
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
