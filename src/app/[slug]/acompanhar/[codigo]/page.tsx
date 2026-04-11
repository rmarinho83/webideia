import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCompanyBySlug, getComplaintByTrackingCode } from '@/lib/db';
import { StatusBadge } from '@/components/StatusBadge';
import { CATEGORY_LABELS, STATUS_LABELS, type ComplaintStatus } from '@/types';

interface Props {
  params: Promise<{ slug: string; codigo: string }>;
}

export const metadata: Metadata = { title: 'Estado da Denúncia' };

function formatDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('pt-PT', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
}

const STATUS_STEPS = [
  { key: 'pending',       label: 'Recebida' },
  { key: 'in_review',     label: 'Em Análise' },
  { key: 'investigating', label: 'Em Investigação' },
  { key: 'resolved',      label: 'Resolvida' },
];
const STATUS_ORDER = ['pending', 'in_review', 'investigating', 'resolved', 'closed'];

export default async function TrackingDetailPage({ params }: Props) {
  const { slug, codigo } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) notFound();

  const complaint = await getComplaintByTrackingCode(company.id, codigo.toUpperCase());
  if (!complaint) notFound();

  const currentIndex = STATUS_ORDER.indexOf(complaint.status);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center">
          <Link href={`/${slug}/acompanhar`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition-colors mr-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Voltar
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${company.primaryColor}20` }}>
              <span className="text-xs font-bold" style={{ color: company.primaryColor }}>
                {company.name.charAt(0)}
              </span>
            </div>
            <span className="font-medium text-gray-900 text-sm">{company.name}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 py-10 px-4">
        <div className="max-w-2xl mx-auto space-y-5">

          {/* Header card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-400 font-mono mb-1">{complaint.trackingCode}</p>
                <h1 className="text-xl font-bold text-gray-900">{complaint.title}</h1>
              </div>
              <StatusBadge status={complaint.status as ComplaintStatus} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm pt-4 border-t border-gray-100">
              <div>
                <span className="text-gray-400">Categoria:</span>
                <span className="ml-2 text-gray-700">{CATEGORY_LABELS[complaint.category]}</span>
              </div>
              <div>
                <span className="text-gray-400">Submetida:</span>
                <span className="ml-2 text-gray-700">{formatDate(complaint.createdAt)}</span>
              </div>
              {complaint.location && (
                <div>
                  <span className="text-gray-400">Local:</span>
                  <span className="ml-2 text-gray-700">{complaint.location}</span>
                </div>
              )}
              {complaint.incidentDate && (
                <div>
                  <span className="text-gray-400">Incidente:</span>
                  <span className="ml-2 text-gray-700">{formatDate(complaint.incidentDate)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Progress stepper */}
          {complaint.status !== 'closed' && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="font-semibold text-gray-800 mb-6">Progresso</h2>
              <div className="flex items-start justify-between relative">
                <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-0">
                  <div
                    className="h-full transition-all"
                    style={{
                      backgroundColor: company.primaryColor,
                      width: `${Math.max(0, (currentIndex / (STATUS_STEPS.length - 1))) * 100}%`,
                    }}
                  />
                </div>
                {STATUS_STEPS.map((step, idx) => {
                  const isDone = currentIndex >= STATUS_ORDER.indexOf(step.key);
                  return (
                    <div key={step.key} className="flex flex-col items-center flex-1 z-10">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors bg-white ${
                        isDone ? 'border-current' : 'border-gray-300'
                      } ${complaint.status === step.key ? 'ring-4' : ''}`}
                        style={isDone
                          ? { borderColor: company.primaryColor, color: company.primaryColor, '--tw-ring-color': `${company.primaryColor}30` } as React.CSSProperties
                          : {}}>
                        {isDone ? (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-gray-300" />
                        )}
                      </div>
                      <p className={`text-xs mt-2 text-center font-medium ${isDone ? '' : 'text-gray-400'}`}
                        style={isDone ? { color: company.primaryColor } : {}}>
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {complaint.status === 'closed' && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex gap-3">
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-gray-600">
                Esta denúncia foi <strong>encerrada</strong>: {STATUS_LABELS[complaint.status as ComplaintStatus]}.
              </p>
            </div>
          )}

          {/* Admin response */}
          {complaint.adminNotes && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                Resposta da Equipa
              </h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{complaint.adminNotes}</p>
            </div>
          )}

          {/* Details */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Detalhes</h2>
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-gray-400 mb-1">Descrição</p>
                <p className="text-gray-700 whitespace-pre-wrap">{complaint.description}</p>
              </div>
              {complaint.evidence && (
                <div>
                  <p className="text-gray-400 mb-1">Evidências</p>
                  <p className="text-gray-700 whitespace-pre-wrap">{complaint.evidence}</p>
                </div>
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
              Última atualização: {formatDate(complaint.updatedAt)}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
