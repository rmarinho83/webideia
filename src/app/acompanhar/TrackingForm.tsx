'use client';

import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { trackComplaint, type ActionResult } from '@/lib/actions';

const initialState: ActionResult<{ trackingCode: string }> = { success: false, errors: {} };

interface TrackingFormProps {
  defaultCode?: string;
}

export function TrackingForm({ defaultCode }: TrackingFormProps) {
  const [state, formAction, isPending] = useActionState(trackComplaint, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success && state.data) {
      router.push(`/acompanhar/${state.data.trackingCode}`);
    }
  }, [state, router]);

  const errors = !state.success && typeof state.errors === 'object' && !Array.isArray(state.errors)
    ? state.errors as Record<string, string[]>
    : {};
  const globalError = !state.success && typeof state.errors === 'string' ? state.errors : null;

  return (
    <form action={formAction} className="space-y-4">
      {globalError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
          {globalError}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Código de Acompanhamento
        </label>
        <input
          type="text"
          name="trackingCode"
          defaultValue={defaultCode}
          placeholder="XXXX-XXXX-XXXX"
          maxLength={14}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg font-mono text-center tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          style={{ letterSpacing: '0.15em' }}
        />
        {errors.trackingCode && (
          <p className="mt-1 text-xs text-red-600">{errors.trackingCode[0]}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isPending ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            A pesquisar...
          </>
        ) : (
          'Acompanhar Denúncia'
        )}
      </button>
    </form>
  );
}
