'use client';

import { useActionState } from 'react';
import { updateStatus, type ActionResult } from '@/lib/actions';
import { STATUS_LABELS, type ComplaintStatus } from '@/types';

const initialState: ActionResult = { success: false, errors: {} };

interface UpdateStatusFormProps {
  complaintId: string;
  currentStatus: ComplaintStatus;
  currentNotes: string | null;
}

export function UpdateStatusForm({ complaintId, currentStatus, currentNotes }: UpdateStatusFormProps) {
  const [state, formAction, isPending] = useActionState(updateStatus, initialState);

  const errors = !state.success && typeof state.errors === 'object' && !Array.isArray(state.errors)
    ? state.errors as Record<string, string[]>
    : {};
  const globalError = !state.success && typeof state.errors === 'string' ? state.errors : null;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={complaintId} />

      {state.success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm">
          {state.message ?? 'Atualizado com sucesso.'}
        </div>
      )}
      {globalError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
          {globalError}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
        <select
          name="status"
          defaultValue={currentStatus}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {(Object.entries(STATUS_LABELS) as [ComplaintStatus, string][]).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        {errors.status && <p className="mt-1 text-xs text-red-600">{errors.status[0]}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notas / Resposta ao Denunciante{' '}
          <span className="text-gray-400 font-normal">(visível ao denunciante)</span>
        </label>
        <textarea
          name="adminNotes"
          rows={5}
          maxLength={2000}
          defaultValue={currentNotes ?? ''}
          placeholder="Adicione notas internas ou uma resposta para o denunciante..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
        {errors.adminNotes && <p className="mt-1 text-xs text-red-600">{errors.adminNotes[0]}</p>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm"
      >
        {isPending ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            A guardar...
          </>
        ) : (
          'Guardar Alterações'
        )}
      </button>
    </form>
  );
}
