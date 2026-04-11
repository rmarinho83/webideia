import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getComplaintByTrackingCode } from '@/lib/db';
import { Header } from '@/components/Header';
import { StatusBadge } from '@/components/StatusBadge';
import { CATEGORY_LABELS, STATUS_LABELS } from '@/types';

export const metadata: Metadata = { title: 'Estado da Denúncia' };

interface Props {
  params: Promise<{ codigo: string }>;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('pt-PT', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
}

const STATUS_STEPS = [
  { key: 'pending', label: 'Recebida' },
  { key: 'in_review', label: 'Em Análise' },
  { key: 'investigating', label: 'Em Investigação' },
  { key: 'resolved', label: 'Resolvida' },
];

export default async function TrackingDetailPage({ params }: Props) {
  const { codigo } = await params;
  const complaint = getComplaintByTrackingCode(codigo.toUpperCase());

  if (!complaint) notFound();

  const statusOrder = ['pending', 'in_review', 'investigating', 'resolved', 'closed'];
  const currentIndex = statusOrder.indexOf(complaint.status);

  return (
    <>
      <Header />
      <main className="flex-1 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <Link href="/acompanhar" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Voltar
          </Link>

          {/* Header card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest font-medium mb-1">
                  Código: <span className="font-mono text-gray-600">{complaint.trackingCode}</span>
                </p>
                <h1 className="text-xl font-bold text-gray-900">{complaint.title}</h1>
              </div>
              <StatusBadge status={complaint.status} className="flex-shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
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
                  <span className="text-gray-400">Data do incidente:</span>
                  <span className="ml-2 text-gray-700">{formatDate(complaint.incidentDate)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Progress tracker */}
          {complaint.status !== 'closed' && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
              <h2 className="font-semibold text-gray-800 mb-6">Progresso</h2>
              <div className="relative">
                <div className="flex items-center justify-between relative">
                  {STATUS_STEPS.map((step, idx) => {
                    const stepIndex = statusOrder.indexOf(step.key);
                    const isDone = currentIndex >= stepIndex;
                    const isCurrent = complaint.status === step.key;
                    return (
                      <div key={step.key} className="flex flex-col items-center flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 border-2 transition-colors ${
                          isDone
                            ? 'bg-blue-600 border-blue-600'
                            : 'bg-white border-gray-300'
                        } ${isCurrent ? 'ring-4 ring-blue-100' : ''}`}>
                          {isDone ? (
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                          )}
                        </div>
                        <p className={`text-xs mt-2 text-center ${isDone ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
                          {step.label}
                        </p>
                        {idx < STATUS_STEPS.length - 1 && (
                          <div className={`absolute h-0.5 top-4 ${
                            currentIndex > stepIndex ? 'bg-blue-600' : 'bg-gray-200'
                          }`}
                            style={{
                              left: `${(100 / (STATUS_STEPS.length - 1)) * idx}%`,
                              width: `${100 / (STATUS_STEPS.length - 1)}%`,
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {complaint.status === 'closed' && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 flex gap-3">
              <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-gray-600">
                Esta denúncia foi encerrada. Estado final: <strong>{STATUS_LABELS[complaint.status]}</strong>.
              </p>
            </div>
          )}

          {/* Admin notes */}
          {complaint.adminNotes && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
              <h2 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
                Resposta da Equipa
              </h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{complaint.adminNotes}</p>
            </div>
          )}

          {/* Complaint details */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Detalhes da Denúncia</h2>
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
    </>
  );
}
