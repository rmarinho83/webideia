'use client';

import { useActionState, useState } from 'react';
import { submitComplaint, type ActionResult } from '@/lib/actions';
import { CATEGORY_LABELS } from '@/types';

const initialState: ActionResult<{ trackingCode: string }> = { success: false, errors: {} };

export function ComplaintForm() {
  const [state, formAction, isPending] = useActionState(submitComplaint, initialState);
  const [isAnonymous, setIsAnonymous] = useState(true);

  if (state.success && state.data) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-green-800 mb-2">Denúncia Submetida</h2>
        <p className="text-green-700 mb-6">
          A sua denúncia foi registada com sucesso. Guarde o código abaixo para acompanhar o estado.
        </p>

        <div className="bg-white border-2 border-green-300 rounded-xl p-6 mb-6 inline-block">
          <p className="text-xs text-gray-500 uppercase tracking-widest font-medium mb-2">
            Código de Acompanhamento
          </p>
          <p className="text-3xl font-mono font-bold text-gray-900 tracking-widest">
            {state.data.trackingCode}
          </p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left max-w-sm mx-auto mb-6">
          <p className="text-yellow-800 text-sm font-medium mb-1">Importante</p>
          <p className="text-yellow-700 text-sm">
            Guarde este código em local seguro. Sem ele não poderá acompanhar a sua denúncia.
            Não partilhe este código com terceiros.
          </p>
        </div>

        <a
          href={`/acompanhar?codigo=${state.data.trackingCode}`}
          className="inline-block bg-green-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
        >
          Acompanhar Denúncia
        </a>
      </div>
    );
  }

  const errors = !state.success && typeof state.errors === 'object' && !Array.isArray(state.errors)
    ? state.errors as Record<string, string[]>
    : {};

  const globalError = !state.success && typeof state.errors === 'string' ? state.errors : null;

  return (
    <form action={formAction} className="space-y-6">
      {globalError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
          {globalError}
        </div>
      )}

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Categoria <span className="text-red-500">*</span>
        </label>
        <select
          name="category"
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          <option value="">Selecione uma categoria...</option>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        {errors.category && (
          <p className="mt-1 text-xs text-red-600">{errors.category[0]}</p>
        )}
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Título da Denúncia <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="title"
          maxLength={120}
          placeholder="Descreva brevemente a situação (mín. 10 caracteres)"
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-600">{errors.title[0]}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descrição Detalhada <span className="text-red-500">*</span>
        </label>
        <textarea
          name="description"
          rows={6}
          maxLength={5000}
          placeholder="Descreva a situação com o máximo de detalhe possível: quem, o quê, quando, onde e como. Mínimo 50 caracteres."
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-600">{errors.description[0]}</p>
        )}
      </div>

      {/* Evidence */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Evidências / Provas{' '}
          <span className="text-gray-400 font-normal">(opcional)</span>
        </label>
        <textarea
          name="evidence"
          rows={3}
          maxLength={2000}
          placeholder="Indique documentos, testemunhas, datas ou outras evidências relevantes."
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Location and Date */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Local <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <input
            type="text"
            name="location"
            maxLength={200}
            placeholder="Ex: Lisboa, Departamento X"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data do Incidente <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <input
            type="date"
            name="incidentDate"
            max={new Date().toISOString().split('T')[0]}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Anonymity */}
      <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
        <h3 className="font-medium text-gray-800 mb-3">Identificação</h3>
        <div className="space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="radio"
              name="isAnonymous"
              value="true"
              defaultChecked
              onChange={() => setIsAnonymous(true)}
              className="mt-0.5"
            />
            <div>
              <p className="text-sm font-medium text-gray-800">Anónimo</p>
              <p className="text-xs text-gray-500">
                A sua identidade não será associada à denúncia.
              </p>
            </div>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="radio"
              name="isAnonymous"
              value="false"
              onChange={() => setIsAnonymous(false)}
              className="mt-0.5"
            />
            <div>
              <p className="text-sm font-medium text-gray-800">Com contacto</p>
              <p className="text-xs text-gray-500">
                Forneça um e-mail para que possamos contactá-lo se necessário. A informação é confidencial.
              </p>
            </div>
          </label>
        </div>

        {!isAnonymous && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail de Contacto <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="contactEmail"
              placeholder="seuemail@exemplo.com"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.contactEmail && (
              <p className="mt-1 text-xs text-red-600">{errors.contactEmail[0]}</p>
            )}
          </div>
        )}
      </div>

      {/* Terms */}
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          name="agreeToTerms"
          id="agreeToTerms"
          className="mt-0.5 w-4 h-4 rounded border-gray-300 text-blue-600"
          required
        />
        <label htmlFor="agreeToTerms" className="text-sm text-gray-600">
          Declaro que as informações fornecidas são verdadeiras e que esta denúncia é feita de boa-fé.
          Compreendo que a submissão de denúncias falsas pode ter consequências legais.
          <span className="text-red-500 ml-1">*</span>
        </label>
      </div>
      {errors.agreeToTerms && (
        <p className="text-xs text-red-600">{errors.agreeToTerms[0]}</p>
      )}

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
            A submeter...
          </>
        ) : (
          'Submeter Denúncia'
        )}
      </button>
    </form>
  );
}
