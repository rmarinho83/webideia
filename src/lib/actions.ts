'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  createComplaint,
  getComplaintByTrackingCode,
  updateComplaintStatus,
} from '@/lib/db';
import { verifyAdminPassword, createSession, destroySession } from '@/lib/auth';
import {
  complaintSchema,
  trackingSchema,
  adminLoginSchema,
  updateStatusSchema,
} from '@/lib/validations';

export type ActionResult<T = undefined> =
  | { success: true; data?: T; message?: string }
  | { success: false; errors: Record<string, string[]> | string };

export async function submitComplaint(
  _prev: ActionResult<{ trackingCode: string }>,
  formData: FormData
): Promise<ActionResult<{ trackingCode: string }>> {
  const raw = {
    category: formData.get('category'),
    title: formData.get('title'),
    description: formData.get('description'),
    evidence: formData.get('evidence') || undefined,
    location: formData.get('location') || undefined,
    incidentDate: formData.get('incidentDate') || undefined,
    isAnonymous: formData.get('isAnonymous') === 'true',
    contactEmail: formData.get('contactEmail') || undefined,
    agreeToTerms: formData.get('agreeToTerms') === 'on',
  };

  const parsed = complaintSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { agreeToTerms: _, ...complaintData } = parsed.data;

  const complaint = createComplaint({
    ...complaintData,
    evidence: complaintData.evidence ?? null,
    location: complaintData.location ?? null,
    incidentDate: complaintData.incidentDate ?? null,
    contactEmail: complaintData.contactEmail || null,
  });

  return {
    success: true,
    data: { trackingCode: complaint.trackingCode },
    message: 'Denúncia submetida com sucesso.',
  };
}

export async function trackComplaint(
  _prev: ActionResult<{ trackingCode: string }>,
  formData: FormData
): Promise<ActionResult<{ trackingCode: string }>> {
  const raw = { trackingCode: formData.get('trackingCode') };
  const parsed = trackingSchema.safeParse(raw);

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const complaint = getComplaintByTrackingCode(parsed.data.trackingCode);
  if (!complaint) {
    return {
      success: false,
      errors: 'Código não encontrado. Verifique e tente novamente.',
    };
  }

  return { success: true, data: { trackingCode: parsed.data.trackingCode } };
}

export async function adminLogin(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = { password: formData.get('password') };
  const parsed = adminLoginSchema.safeParse(raw);

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const valid = await verifyAdminPassword(parsed.data.password);
  if (!valid) {
    return { success: false, errors: 'Palavra-passe incorreta.' };
  }

  await createSession();
  redirect('/admin');
}

export async function adminLogout(): Promise<void> {
  await destroySession();
  redirect('/admin/login');
}

export async function updateStatus(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    id: formData.get('id'),
    status: formData.get('status'),
    adminNotes: formData.get('adminNotes') || undefined,
  };

  const parsed = updateStatusSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const updated = updateComplaintStatus(
    parsed.data.id,
    parsed.data.status,
    parsed.data.adminNotes
  );

  if (!updated) {
    return { success: false, errors: 'Denúncia não encontrada.' };
  }

  revalidatePath('/admin');
  revalidatePath(`/admin/denuncias/${parsed.data.id}`);

  return { success: true, message: 'Estado atualizado com sucesso.' };
}
