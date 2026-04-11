import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { Complaint } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'complaints.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (_db) return _db;
  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  initSchema(_db);
  return _db;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      trackingCode TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      evidence TEXT,
      location TEXT,
      incidentDate TEXT,
      isAnonymous INTEGER NOT NULL DEFAULT 1,
      contactEmail TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      adminNotes TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaintId TEXT NOT NULL,
      action TEXT NOT NULL,
      oldStatus TEXT,
      newStatus TEXT,
      performedBy TEXT NOT NULL DEFAULT 'system',
      createdAt TEXT NOT NULL,
      FOREIGN KEY (complaintId) REFERENCES complaints(id)
    );
  `);
}

export function createComplaint(
  data: Omit<Complaint, 'id' | 'trackingCode' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>
): Complaint {
  const db = getDb();
  const { randomUUID } = require('crypto');
  const id = randomUUID();
  const trackingCode = generateTrackingCode();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO complaints (id, trackingCode, category, title, description, evidence, location, incidentDate, isAnonymous, contactEmail, status, adminNotes, createdAt, updatedAt)
    VALUES (@id, @trackingCode, @category, @title, @description, @evidence, @location, @incidentDate, @isAnonymous, @contactEmail, 'pending', NULL, @createdAt, @updatedAt)
  `);

  stmt.run({
    id,
    trackingCode,
    category: data.category,
    title: data.title,
    description: data.description,
    evidence: data.evidence ?? null,
    location: data.location ?? null,
    incidentDate: data.incidentDate ?? null,
    isAnonymous: data.isAnonymous ? 1 : 0,
    contactEmail: data.contactEmail ?? null,
    createdAt: now,
    updatedAt: now,
  });

  logAudit(db, id, 'created', null, 'pending');

  return getComplaintById(id)!;
}

export function getComplaintById(id: string): Complaint | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? rowToComplaint(row) : null;
}

export function getComplaintByTrackingCode(trackingCode: string): Complaint | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM complaints WHERE trackingCode = ?').get(trackingCode) as Record<string, unknown> | undefined;
  return row ? rowToComplaint(row) : null;
}

export function getAllComplaints(filters?: {
  status?: string;
  category?: string;
  search?: string;
}): Complaint[] {
  const db = getDb();
  let query = 'SELECT * FROM complaints WHERE 1=1';
  const params: unknown[] = [];

  if (filters?.status) {
    query += ' AND status = ?';
    params.push(filters.status);
  }
  if (filters?.category) {
    query += ' AND category = ?';
    params.push(filters.category);
  }
  if (filters?.search) {
    query += ' AND (title LIKE ? OR description LIKE ? OR trackingCode LIKE ?)';
    const term = `%${filters.search}%`;
    params.push(term, term, term);
  }

  query += ' ORDER BY createdAt DESC';
  const rows = db.prepare(query).all(...params) as Record<string, unknown>[];
  return rows.map(rowToComplaint);
}

export function updateComplaintStatus(
  id: string,
  status: Complaint['status'],
  adminNotes?: string
): Complaint | null {
  const db = getDb();
  const existing = getComplaintById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE complaints SET status = ?, adminNotes = ?, updatedAt = ? WHERE id = ?
  `).run(status, adminNotes ?? existing.adminNotes, now, id);

  logAudit(db, id, 'status_changed', existing.status, status);

  return getComplaintById(id);
}

export function getStats() {
  const db = getDb();
  const total = (db.prepare('SELECT COUNT(*) as count FROM complaints').get() as { count: number }).count;
  const byStatus = db.prepare(
    'SELECT status, COUNT(*) as count FROM complaints GROUP BY status'
  ).all() as { status: string; count: number }[];
  const byCategory = db.prepare(
    'SELECT category, COUNT(*) as count FROM complaints GROUP BY category'
  ).all() as { category: string; count: number }[];
  const recentCount = (db.prepare(
    "SELECT COUNT(*) as count FROM complaints WHERE createdAt >= datetime('now', '-30 days')"
  ).get() as { count: number }).count;

  return { total, byStatus, byCategory, recentCount };
}

export function getAuditLog(complaintId: string) {
  const db = getDb();
  return db.prepare(
    'SELECT * FROM audit_log WHERE complaintId = ? ORDER BY createdAt ASC'
  ).all(complaintId) as {
    id: number;
    complaintId: string;
    action: string;
    oldStatus: string | null;
    newStatus: string | null;
    performedBy: string;
    createdAt: string;
  }[];
}

function logAudit(
  db: Database.Database,
  complaintId: string,
  action: string,
  oldStatus: string | null,
  newStatus: string | null
): void {
  db.prepare(`
    INSERT INTO audit_log (complaintId, action, oldStatus, newStatus, performedBy, createdAt)
    VALUES (?, ?, ?, ?, 'admin', ?)
  `).run(complaintId, action, oldStatus, newStatus, new Date().toISOString());
}

function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 12; i++) {
    if (i === 4 || i === 8) code += '-';
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function rowToComplaint(row: Record<string, unknown>): Complaint {
  return {
    id: row.id as string,
    trackingCode: row.trackingCode as string,
    category: row.category as Complaint['category'],
    title: row.title as string,
    description: row.description as string,
    evidence: row.evidence as string | null,
    location: row.location as string | null,
    incidentDate: row.incidentDate as string | null,
    isAnonymous: Boolean(row.isAnonymous),
    contactEmail: row.contactEmail as string | null,
    status: row.status as Complaint['status'],
    adminNotes: row.adminNotes as string | null,
    createdAt: row.createdAt as string,
    updatedAt: row.updatedAt as string,
  };
}
