import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { getComplaintById, getCompanyById, getAuditLog } from '@/lib/db';
import { CATEGORY_LABELS, STATUS_LABELS, type ComplaintStatus, type ComplaintCategory } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { UpdateStatusForm } from './UpdateStatusForm';

export const metadata: Metadata = { title: 'Detalhes da Denúncia' };

interface Props {
  params: Promise<{ id: string; complaintId: string }>;
}

function formatDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('pt-PT', {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default async function ComplaintDetailPage({ params }: Props) {
  const session = await requireAdmin();
  const { id, complaintId } = await params;

  if (session.role === 'company_admin' && session.companyId !== id) {
    redirect(`/admin/empresas/${session.companyId}`);
  }

  const [complaint, company] = await Promise.all([
    getComplaintById(complaintId),
    getCompanyById(id),
  ]);

  if (!complaint || !company || complaint.companyId !== id) notFound();

  const auditLog = await getAuditLog(complaintId);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Link href={`/admin/empresas/${id}`} className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${company.primaryColor}40` }}>
            <span className="text-xs font-bold" style={{ color: company.primaryColor }}>
              {company.name.charAt(0)}
            </span>
          </div>
          <span className="font-semibold">{company.name} — Denúncia</span>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-6">

          {/* Main */}
          <div className="lg:col-span-2 space-y-5">

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs text-gray-400 font-mono mb-1">{complaint.trackingCode}</p>
                  <h1 className="text-xl font-bold text-gray-900">{complaint.title}</h1>
                </div>
                <StatusBadge status={complaint.status as ComplaintStatus} />
              </div>
              <dl className="grid grid-cols-2 gap-4 text-sm border-t border-gray-100 pt-5">
                <div>
                  <dt className="text-gray-400 text-xs mb-0.5">Categoria</dt>
                  <dd className="text-gray-800">{CATEGORY_LABELS[complaint.category as ComplaintCategory]}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 text-xs mb-0.5">Tipo</dt>
                  <dd className="text-gray-800">{complaint.isAnonymous ? 'Anónimo' : 'Com contacto'}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 text-xs mb-0.5">Submetida em</dt>
                  <dd className="text-gray-800">{formatDate(complaint.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 text-xs mb-0.5">Última atualização</dt>
                  <dd className="text-gray-800">{formatDate(complaint.updatedAt)}</dd>
                </div>
                {complaint.location && (
                  <div><dt className="text-gray-400 text-xs mb-0.5">Local</dt>
                    <dd className="text-gray-800">{complaint.location}</dd></div>
                )}
                {complaint.incidentDate && (
                  <div><dt className="text-gray-400 text-xs mb-0.5">Data do incidente</dt>
                    <dd className="text-gray-800">{formatDate(complaint.incidentDate)}</dd></div>
                )}
                {complaint.contactEmail && (
                  <div className="col-span-2">
                    <dt className="text-gray-400 text-xs mb-0.5">E-mail de contacto</dt>
                    <dd className="text-gray-800">{complaint.contactEmail}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-800 mb-3">Descrição</h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{complaint.description}</p>
            </div>

            {complaint.evidence && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="font-semibold text-gray-800 mb-3">Evidências / Provas</h2>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{complaint.evidence}</p>
              </div>
            )}

            {/* Audit log */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-800 mb-4">Histórico de Atividade</h2>
              <ol className="relative border-l border-gray-200 space-y-4 ml-3">
                {auditLog.map((entry) => (
                  <li key={entry.id} className="ml-4">
                    <div className="absolute w-3 h-3 bg-blue-200 rounded-full -left-1.5 border-2 border-white" />
                    <div className="text-xs text-gray-400 mb-0.5">{formatDate(entry.createdAt)}</div>
                    <p className="text-sm text-gray-700">
                      {entry.action === 'created' && 'Denúncia criada'}
                      {entry.action === 'status_changed' && (
                        <>
                          Estado alterado:{' '}
                          <strong>{entry.oldStatus ? STATUS_LABELS[entry.oldStatus as ComplaintStatus] : '—'}</strong>
                          {' → '}
                          <strong>{entry.newStatus ? STATUS_LABELS[entry.newStatus as ComplaintStatus] : '—'}</strong>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-6">
              <h2 className="font-semibold text-gray-800 mb-4">Gerir Denúncia</h2>
              <UpdateStatusForm
                complaintId={complaint.id}
                currentStatus={complaint.status as ComplaintStatus}
                currentNotes={complaint.adminNotes}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
