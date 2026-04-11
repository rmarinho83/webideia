import { z } from 'zod';

const CATEGORIES = [
  'corruption', 'fraud', 'harassment', 'discrimination',
  'data_breach', 'environmental', 'financial', 'safety', 'other',
] as const;

const STATUSES = [
  'pending', 'in_review', 'investigating', 'resolved', 'closed',
] as const;

export const complaintSchema = z.object({
  category: z.enum(CATEGORIES, { message: 'Selecione uma categoria' }),
  title: z
    .string()
    .min(10, 'O título deve ter pelo menos 10 caracteres')
    .max(120, 'O título não pode exceder 120 caracteres'),
  description: z
    .string()
    .min(50, 'A descrição deve ter pelo menos 50 caracteres')
    .max(5000, 'A descrição não pode exceder 5000 caracteres'),
  evidence: z
    .string()
    .max(2000, 'As evidências não podem exceder 2000 caracteres')
    .optional(),
  location: z
    .string()
    .max(200, 'A localização não pode exceder 200 caracteres')
    .optional(),
  incidentDate: z.string().optional(),
  isAnonymous: z.boolean().default(true),
  contactEmail: z
    .string()
    .email('E-mail inválido')
    .optional()
    .or(z.literal('')),
  agreeToTerms: z.boolean().refine((v) => v, {
    message: 'É necessário aceitar os termos para prosseguir',
  }),
}).refine(
  (data) => {
    if (!data.isAnonymous && (!data.contactEmail || data.contactEmail === '')) {
      return false;
    }
    return true;
  },
  {
    message: 'Forneça um e-mail de contacto se não desejar anonimato',
    path: ['contactEmail'],
  }
);

export const trackingSchema = z.object({
  trackingCode: z
    .string()
    .min(1, 'Insira o código de acompanhamento')
    .transform((v) => v.toUpperCase().replace(/[^A-Z0-9-]/g, '')),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, 'Palavra-passe obrigatória'),
});

export const updateStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUSES),
  adminNotes: z.string().max(2000).optional(),
});

export type ComplaintFormData = z.infer<typeof complaintSchema>;
export type TrackingFormData = z.infer<typeof trackingSchema>;
export type UpdateStatusFormData = z.infer<typeof updateStatusSchema>;
