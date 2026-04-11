'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  createComplaint,
  getComplaintByTrackingCode,
  updateComplaintStatus,
  createCompany,
  updateCompany,
  getCompanyBySlug,
} from '@/lib/db';
import {
  verifySuperAdminPassword,
  verifyCompanyAdminPassword,
  createSuperAdminSession,
  createCompanyAdminSession,
  destroySession,
  hashPassword,
} from '@/lib/auth';
import {
  complaintSchema,
  trackingSchema,
  adminLoginSchema,
  updateStatusSchema,
  companySchema,
  updateCompanySchema,
} from '@/lib/validations';

export type ActionResult<T = undefined> =
  | { success: true; data?: T; message?: string }
  | { success: false; errors: Record<string, string[]> | string };

// ---------------------------------------------------------------------------
// Public actions
// ---------------------------------------------------------------------------

export async function submitComplaint(
  _prev: ActionResult<{ trackingCode: string }>,
  formData: FormData
): Promise<ActionResult<{ trackingCode: string }>> {
  const companyId = formData.get('companyId') as string;
  if (!companyId) return { success: false, errors: 'Empresa não identificada.' };

  const raw = {
    category:     formData.get('category'),
    title:        formData.get('title'),
    description:  formData.get('description'),
    evidence:     formData.get('evidence') || undefined,
    location:     formData.get('location') || undefined,
    incidentDate: formData.get('incidentDate') || undefined,
    isAnonymous:  formData.get('isAnonymous') === 'true',
    contactEmail: formData.get('contactEmail') || undefined,
    agreeToTerms: formData.get('agreeToTerms') === 'on',
  };

  const parsed = complaintSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { agreeToTerms: _, ...data } = parsed.data;

  const complaint = await createComplaint(companyId, {
    ...data,
    evidence:     data.evidence ?? null,
    location:     data.location ?? null,
    incidentDate: data.incidentDate ?? null,
    contactEmail: data.contactEmail || null,
  });

  return { success: true, data: { trackingCode: complaint.trackingCode } };
}

export async function trackComplaint(
  _prev: ActionResult<{ trackingCode: string }>,
  formData: FormData
): Promise<ActionResult<{ trackingCode: string }>> {
  const companyId = formData.get('companyId') as string;
  if (!companyId) return { success: false, errors: 'Empresa não identificada.' };

  const raw = { trackingCode: formData.get('trackingCode') };
  const parsed = trackingSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const complaint = await getComplaintByTrackingCode(companyId, parsed.data.trackingCode);
  if (!complaint) {
    return { success: false, errors: 'Código não encontrado. Verifique e tente novamente.' };
  }

  return { success: true, data: { trackingCode: parsed.data.trackingCode } };
}

// ---------------------------------------------------------------------------
// Admin auth actions
// ---------------------------------------------------------------------------

export async function adminLogin(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    role:        formData.get('role'),
    companySlug: formData.get('companySlug') || undefined,
    password:    formData.get('password'),
  };

  const parsed = adminLoginSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  if (parsed.data.role === 'super_admin') {
    const ok = await verifySuperAdminPassword(parsed.data.password);
    if (!ok) return { success: false, errors: 'Palavra-passe incorreta.' };
    await createSuperAdminSession();
    redirect('/admin');
  } else {
    const slug = parsed.data.companySlug!;
    const companyId = await verifyCompanyAdminPassword(slug, parsed.data.password);
    if (!companyId) return { success: false, errors: 'Empresa ou palavra-passe incorreta.' };
    await createCompanyAdminSession(companyId, slug);
    redirect(`/admin/empresas/${companyId}`);
  }
}

export async function adminLogout(): Promise<void> {
  await destroySession();
  redirect('/admin/login');
}

// ---------------------------------------------------------------------------
// Complaint management
// ---------------------------------------------------------------------------

export async function updateStatus(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    id:         formData.get('id'),
    status:     formData.get('status'),
    adminNotes: formData.get('adminNotes') || undefined,
  };

  const parsed = updateStatusSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const updated = await updateComplaintStatus(
    parsed.data.id,
    parsed.data.status,
    parsed.data.adminNotes
  );

  if (!updated) return { success: false, errors: 'Denúncia não encontrada.' };

  revalidatePath('/admin');
  revalidatePath(`/admin/empresas/${updated.companyId}`);
  revalidatePath(`/admin/empresas/${updated.companyId}/denuncias/${parsed.data.id}`);

  return { success: true, message: 'Estado atualizado com sucesso.' };
}

// ---------------------------------------------------------------------------
// Company management (super admin)
// ---------------------------------------------------------------------------

export async function createCompanyAction(
  _prev: ActionResult<{ id: string }>,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const raw = {
    slug:          formData.get('slug'),
    name:          formData.get('name'),
    description:   formData.get('description') || undefined,
    primaryColor:  formData.get('primaryColor') || '#2563eb',
    adminPassword: formData.get('adminPassword'),
  };

  const parsed = companySchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const existing = await getCompanyBySlug(parsed.data.slug);
  if (existing) {
    return { success: false, errors: { slug: ['Este identificador já está em uso'] } };
  }

  const passwordHash = await hashPassword(parsed.data.adminPassword);
  const company = await createCompany({
    slug:              parsed.data.slug,
    name:              parsed.data.name,
    description:       parsed.data.description,
    primaryColor:      parsed.data.primaryColor,
    adminPasswordHash: passwordHash,
  });

  revalidatePath('/admin/empresas');
  return { success: true, data: { id: company.id }, message: 'Empresa criada com sucesso.' };
}

export async function updateCompanyAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    id:            formData.get('id'),
    name:          formData.get('name') || undefined,
    description:   formData.get('description') || undefined,
    primaryColor:  formData.get('primaryColor') || undefined,
    adminPassword: formData.get('adminPassword') || undefined,
    isActive:      formData.get('isActive') === 'true' ? true
                 : formData.get('isActive') === 'false' ? false
                 : undefined,
  };

  const parsed = updateCompanySchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const updateData: Parameters<typeof updateCompany>[1] = {
    name:         parsed.data.name,
    description:  parsed.data.description,
    primaryColor: parsed.data.primaryColor,
    isActive:     parsed.data.isActive,
  };

  if (parsed.data.adminPassword) {
    updateData.adminPasswordHash = await hashPassword(parsed.data.adminPassword);
  }

  await updateCompany(parsed.data.id, updateData);

  revalidatePath('/admin/empresas');
  revalidatePath(`/admin/empresas/${parsed.data.id}`);

  return { success: true, message: 'Empresa atualizada com sucesso.' };
}
