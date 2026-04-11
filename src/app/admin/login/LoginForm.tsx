'use client';

import { useActionState, useState } from 'react';
import { adminLogin, type ActionResult } from '@/lib/actions';

const initialState: ActionResult = { success: false, errors: {} };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(adminLogin, initialState);
  const [role, setRole] = useState<'super_admin' | 'company_admin'>('company_admin');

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

      {/* Role selector */}
      <div>
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-widest mb-2">
          Tipo de Acesso
        </label>
        <div className="grid grid-cols-2 gap-2">
          {([
            { value: 'company_admin', label: 'Empresa' },
            { value: 'super_admin',   label: 'Super Admin' },
          ] as const).map(({ value, label }) => (
            <label key={value}
              className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-colors text-sm font-medium ${
                role === value
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}>
              <input type="radio" name="role" value={value} checked={role === value}
                onChange={() => setRole(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Company slug (company admin only) */}
      {role === 'company_admin' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Identificador da Empresa
          </label>
          <input type="text" name="companySlug" placeholder="ex: minha-empresa"
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          {errors.companySlug && (
            <p className="mt-1 text-xs text-red-600">{errors.companySlug[0]}</p>
          )}
        </div>
      )}

      {/* Password */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Palavra-passe
        </label>
        <input type="password" name="password" autoComplete="current-password"
          placeholder="••••••••"
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        {errors.password && (
          <p className="mt-1 text-xs text-red-600">{errors.password[0]}</p>
        )}
      </div>

      <button type="submit" disabled={isPending}
        className="w-full bg-gray-900 text-white font-semibold py-3 px-6 rounded-lg hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
        {isPending ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            A entrar...
          </>
        ) : 'Entrar'}
      </button>
    </form>
  );
}
