import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { getGlobalStats, getAllCompanies, getCompanyStats } from '@/lib/db';
import { adminLogout } from '@/lib/actions';
import { StatusBadge } from '@/components/StatusBadge';
import type { ComplaintStatus } from '@/types';

export const metadata: Metadata = { title: 'Painel Admin' };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await requireAdmin();

  // Company admin: redirect to their company
  if (session.role === 'company_admin') {
    redirect(`/admin/empresas/${session.companyId}`);
  }

  // Super admin dashboard
  const [stats, companies] = await Promise.all([getGlobalStats(), getAllCompanies()]);

  return (
    <div className="min-h-screen bg-gray-50">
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
            <span className="font-semibold">Super Administração</span>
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
        {/* Global stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Empresas Ativas', value: stats.totalCompanies, color: 'text-blue-700' },
            { label: 'Total Denúncias', value: stats.totalComplaints, color: 'text-gray-800' },
            { label: 'Pendentes', value: stats.pendingComplaints, color: 'text-yellow-700' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{label}</p>
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Company cards */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Empresas</h2>
          <Link href="/admin/empresas"
            className="text-sm text-blue-600 hover:text-blue-800">
            Gerir empresas →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
          <Link href="/admin/empresas/nova"
            className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-gray-300 hover:text-gray-500 transition-colors">
            <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-sm font-medium">Nova Empresa</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

async function CompanyCard({ company }: { company: Awaited<ReturnType<typeof getAllCompanies>>[0] }) {
  const stats = await getCompanyStats(company.id);
  const pending = stats.byStatus.find((s) => s.status === 'pending')?.count ?? 0;

  return (
    <Link href={`/admin/empresas/${company.id}`}
      className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${company.primaryColor}20` }}>
            <span className="text-sm font-bold" style={{ color: company.primaryColor }}>
              {company.name.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">{company.name}</p>
            <p className="text-xs text-gray-400 font-mono">{company.slug}</p>
          </div>
        </div>
        {!company.isActive && (
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Inativa</span>
        )}
      </div>
      <div className="flex gap-4 text-sm">
        <div>
          <span className="text-gray-400 text-xs">Total</span>
          <p className="font-semibold text-gray-800">{stats.total}</p>
        </div>
        <div>
          <span className="text-gray-400 text-xs">Pendentes</span>
          <p className={`font-semibold ${pending > 0 ? 'text-yellow-600' : 'text-gray-400'}`}>
            {pending}
          </p>
        </div>
        <div>
          <span className="text-gray-400 text-xs">30 dias</span>
          <p className="font-semibold text-blue-600">{stats.recentCount}</p>
        </div>
      </div>
    </Link>
  );
}
