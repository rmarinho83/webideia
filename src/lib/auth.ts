import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { getCompanyBySlug } from '@/lib/db';

const SUPER_ADMIN_HASH =
  process.env.ADMIN_PASSWORD_HASH ||
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCBMq/2hphTgBYXFGAqQXiy'; // admin123

const COOKIE_NAME = 'admin_session';
const SESSION_TTL = 8 * 60 * 60 * 1000; // 8 hours

export type AdminSession =
  | { role: 'super_admin' }
  | { role: 'company_admin'; companyId: string; companySlug: string };

// ---------------------------------------------------------------------------
// Password verification
// ---------------------------------------------------------------------------

export async function verifySuperAdminPassword(password: string): Promise<boolean> {
  return bcrypt.compare(password, SUPER_ADMIN_HASH);
}

export async function verifyCompanyAdminPassword(
  slug: string,
  password: string
): Promise<string | null> {
  const company = await getCompanyBySlug(slug);
  if (!company) return null;
  const ok = await bcrypt.compare(password, company.adminPasswordHash);
  return ok ? company.id : null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

// ---------------------------------------------------------------------------
// Session management
// ---------------------------------------------------------------------------

export async function createSuperAdminSession(): Promise<void> {
  await setSession({ role: 'super_admin', ts: Date.now() });
}

export async function createCompanyAdminSession(
  companyId: string,
  companySlug: string
): Promise<void> {
  await setSession({ role: 'company_admin', companyId, companySlug, ts: Date.now() });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
    if (Date.now() - payload.ts > SESSION_TTL) return null;

    if (payload.role === 'super_admin') {
      return { role: 'super_admin' };
    }
    if (payload.role === 'company_admin' && payload.companyId) {
      return {
        role: 'company_admin',
        companyId: payload.companyId as string,
        companySlug: payload.companySlug as string,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function requireSuperAdmin(): Promise<void | never> {
  const session = await getSession();
  if (session?.role !== 'super_admin') {
    const { redirect } = await import('next/navigation');
    redirect('/admin/login');
  }
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) {
    const { redirect } = await import('next/navigation');
    redirect('/admin/login');
  }
  return session!;
}

// ---------------------------------------------------------------------------
// Internal helper
// ---------------------------------------------------------------------------

async function setSession(payload: Record<string, unknown>): Promise<void> {
  const cookieStore = await cookies();
  const token = Buffer.from(JSON.stringify(payload)).toString('base64');
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_TTL / 1000,
    path: '/',
  });
}
