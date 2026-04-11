import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

// In production, use environment variables and a proper secrets manager
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH
  || '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCBMq/2hphTgBYXFGAqQXiy'; // default: "admin123"

const SESSION_SECRET = process.env.SESSION_SECRET || 'change-this-in-production-32chars!!';
const COOKIE_NAME = 'admin_session';

export async function verifyAdminPassword(password: string): Promise<boolean> {
  return bcrypt.compare(password, ADMIN_PASSWORD_HASH);
}

export async function createSession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionToken = Buffer.from(
    JSON.stringify({ role: 'admin', ts: Date.now() })
  ).toString('base64');
  cookieStore.set(COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 8, // 8 hours
    path: '/',
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());
    // Session expires after 8 hours
    if (Date.now() - payload.ts > 8 * 60 * 60 * 1000) return false;
    return payload.role === 'admin';
  } catch {
    return false;
  }
}
