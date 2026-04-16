import { z } from 'zod';
import { RESERVED_SLUGS } from '@/types';

const CATEGORIES = [
  'corruption', 'fraud', 'harassment', 'discrimination',
  'data_breach', 'environmental', 'financial', 'safety', 'other',
] as const;

const STATUSES = [
  'pending', 'in_review', 'investigating', 'resolved', 'closed',
] as const;

export const complaintSchema = z.object({
  category: z.enum(CATEGORIES, { message: 'Selecione uma categoria' }),
  title: z.string()
    .min(10, 'O título deve ter pelo menos 10 caracteres')
    .max(120, 'O título não pode exceder 120 caracteres'),
  description: z.string()
    .min(50, 'A descrição deve ter pelo menos 50 caracteres')
    .max(5000, 'A descrição não pode exceder 5000 caracteres'),
  evidence: z.string().max(2000).optional(),
  location: z.string().max(200).optional(),
  incidentDate: z.string().optional(),
  isAnonymous: z.boolean().default(true),
  contactEmail: z.string().email('E-mail inválido').optional().or(z.literal('')),
  agreeToTerms: z.boolean().refine((v) => v, {
    message: 'É necessário aceitar os termos para prosseguir',
  }),
}).refine(
  (data) => data.isAnonymous || (data.contactEmail && data.contactEmail !== ''),
  { message: 'Forneça um e-mail de contacto se não desejar anonimato', path: ['contactEmail'] }
);

export const trackingSchema = z.object({
  trackingCode: z.string()
    .min(1, 'Insira o código de acompanhamento')
    .transform((v) => v.toUpperCase().replace(/[^A-Z0-9-]/g, '')),
});

export const adminLoginSchema = z.object({
  role: z.enum(['super_admin', 'company_admin']),
  companySlug: z.string().optional(),
  password: z.string().min(1, 'Palavra-passe obrigatória'),
}).refine(
  (data) => data.role === 'super_admin' || (data.companySlug && data.companySlug.trim() !== ''),
  { message: 'Introduza o identificador da empresa', path: ['companySlug'] }
);

export const updateStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUSES),
  adminNotes: z.string().max(2000).optional(),
});

export const companySchema = z.object({
  slug: z.string()
    .min(2, 'O identificador deve ter pelo menos 2 caracteres')
    .max(100, 'O identificador não pode exceder 100 caracteres')
    .regex(/^[a-z0-9-]+$/, 'Apenas letras minúsculas, números e hífens')
    .refine((s) => !RESERVED_SLUGS.includes(s), { message: 'Este identificador é reservado' }),
  name: z.string()
    .min(2, 'O nome deve ter pelo menos 2 caracteres')
    .max(200, 'O nome não pode exceder 200 caracteres'),
  description: z.string().max(500).optional(),
  primaryColor: z.string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida (formato: #rrggbb)')
    .default('#2563eb'),
  adminPassword: z.string()
    .min(8, 'A palavra-passe deve ter pelo menos 8 caracteres'),
});

export const updateCompanySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(200).optional(),
  description: z.string().max(500).optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  adminPassword: z.string().min(8).optional().or(z.literal('')),
  isActive: z.boolean().optional(),
});

export type ComplaintFormData = z.infer<typeof complaintSchema>;
export type CompanyFormData = z.infer<typeof companySchema>;
