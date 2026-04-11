'use client';

import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { createCompanyAction, type ActionResult } from '@/lib/actions';

const initialState: ActionResult<{ id: string }> = { success: false, errors: {} };

export function CompanyForm() {
  const [state, formAction, isPending] = useActionState(createCompanyAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success && state.data) {
      router.push(`/admin/empresas/${state.data.id}`);
    }
  }, [state, router]);

  const errors = !state.success && typeof state.errors === 'object' && !Array.isArray(state.errors)
    ? state.errors as Record<string, string[]>
    : {};
  const globalError = !state.success && typeof state.errors === 'string' ? state.errors : null;

  return (
    <form action={formAction} className="space-y-5">
      {globalError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
          {globalError}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome da Empresa <span className="text-red-500">*</span>
          </label>
          <input type="text" name="name" maxLength={200} placeholder="Acme, SA"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name[0]}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Identificador (slug) <span className="text-red-500">*</span>
          </label>
          <input type="text" name="slug" maxLength={100} placeholder="acme"
            pattern="[a-z0-9-]+"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <p className="text-xs text-gray-400 mt-1">Apenas letras minúsculas, números e hífens</p>
          {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug[0]}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descrição <span className="text-gray-400 font-normal">(opcional)</span>
        </label>
        <textarea name="description" rows={2} maxLength={500}
          placeholder="Breve descrição do canal de denúncias desta empresa"
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cor Principal
          </label>
          <div className="flex gap-2">
            <input type="color" name="primaryColor" defaultValue="#2563eb"
              className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer p-1" />
            <input type="text" placeholder="#2563eb" readOnly
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-mono bg-gray-50" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Palavra-passe do Admin <span className="text-red-500">*</span>
          </label>
          <input type="password" name="adminPassword" minLength={8}
            placeholder="Mínimo 8 caracteres"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          {errors.adminPassword && (
            <p className="mt-1 text-xs text-red-600">{errors.adminPassword[0]}</p>
          )}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isPending}
          className="bg-blue-600 text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm">
          {isPending ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              A criar...
            </>
          ) : 'Criar Empresa'}
        </button>
        <a href="/admin/empresas"
          className="py-2.5 px-6 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors text-sm font-medium">
          Cancelar
        </a>
      </div>
    </form>
  );
}
