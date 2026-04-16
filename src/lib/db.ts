import mysql from 'mysql2/promise';
import type { Complaint, Company } from '@/types';

// ---------------------------------------------------------------------------
// Connection pool
// ---------------------------------------------------------------------------

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'complaints_db',
  waitForConnections: true,
  connectionLimit: 10,
  timezone: '+00:00',
  decimalNumbers: true,
});

// ---------------------------------------------------------------------------
// Schema initialisation (idempotent)
// ---------------------------------------------------------------------------

let _initPromise: Promise<void> | null = null;

async function ensureSchema(): Promise<void> {
  if (_initPromise) return _initPromise;
  _initPromise = (async () => {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS companies (
        id           VARCHAR(36)  PRIMARY KEY,
        slug         VARCHAR(100) UNIQUE NOT NULL,
        name         VARCHAR(200) NOT NULL,
        description  TEXT,
        primaryColor VARCHAR(7)   NOT NULL DEFAULT '#2563eb',
        adminPasswordHash VARCHAR(200) NOT NULL,
        isActive     TINYINT(1)   NOT NULL DEFAULT 1,
        createdAt    DATETIME     NOT NULL,
        updatedAt    DATETIME     NOT NULL,
        INDEX idx_slug (slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS complaints (
        id            VARCHAR(36)  PRIMARY KEY,
        companyId     VARCHAR(36)  NOT NULL,
        trackingCode  VARCHAR(14)  UNIQUE NOT NULL,
        category      VARCHAR(50)  NOT NULL,
        title         VARCHAR(120) NOT NULL,
        description   TEXT         NOT NULL,
        evidence      TEXT,
        location      VARCHAR(200),
        incidentDate  DATE,
        isAnonymous   TINYINT(1)   NOT NULL DEFAULT 1,
        contactEmail  VARCHAR(200),
        status        VARCHAR(20)  NOT NULL DEFAULT 'pending',
        adminNotes    TEXT,
        createdAt     DATETIME     NOT NULL,
        updatedAt     DATETIME     NOT NULL,
        FOREIGN KEY (companyId) REFERENCES companies(id),
        INDEX idx_company   (companyId),
        INDEX idx_tracking  (trackingCode),
        INDEX idx_status    (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS audit_log (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        complaintId  VARCHAR(36) NOT NULL,
        action       VARCHAR(50) NOT NULL,
        oldStatus    VARCHAR(20),
        newStatus    VARCHAR(20),
        performedBy  VARCHAR(100) NOT NULL DEFAULT 'system',
        createdAt    DATETIME    NOT NULL,
        FOREIGN KEY (complaintId) REFERENCES complaints(id),
        INDEX idx_complaint (complaintId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
  })();
  return _initPromise;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function newId(): string {
  return crypto.randomUUID();
}

function now(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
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
    id:           row.id as string,
    companyId:    row.companyId as string,
    trackingCode: row.trackingCode as string,
    category:     row.category as Complaint['category'],
    title:        row.title as string,
    description:  row.description as string,
    evidence:     (row.evidence as string | null) ?? null,
    location:     (row.location as string | null) ?? null,
    incidentDate: row.incidentDate
      ? String(row.incidentDate).slice(0, 10)
      : null,
    isAnonymous:  Boolean(row.isAnonymous),
    contactEmail: (row.contactEmail as string | null) ?? null,
    status:       row.status as Complaint['status'],
    adminNotes:   (row.adminNotes as string | null) ?? null,
    createdAt:    String(row.createdAt),
    updatedAt:    String(row.updatedAt),
  };
}

function rowToCompany(row: Record<string, unknown>): Company {
  return {
    id:                row.id as string,
    slug:              row.slug as string,
    name:              row.name as string,
    description:       (row.description as string | null) ?? null,
    primaryColor:      row.primaryColor as string,
    adminPasswordHash: row.adminPasswordHash as string,
    isActive:          Boolean(row.isActive),
    createdAt:         String(row.createdAt),
    updatedAt:         String(row.updatedAt),
  };
}

// ---------------------------------------------------------------------------
// Company queries
// ---------------------------------------------------------------------------

export async function createCompany(data: {
  slug: string;
  name: string;
  description?: string;
  primaryColor?: string;
  adminPasswordHash: string;
}): Promise<Company> {
  await ensureSchema();
  const id = newId();
  const ts = now();
  await pool.execute(
    `INSERT INTO companies (id, slug, name, description, primaryColor, adminPasswordHash, isActive, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [id, data.slug, data.name, data.description ?? null, data.primaryColor ?? '#2563eb', data.adminPasswordHash, ts, ts]
  );
  return (await getCompanyById(id))!;
}

export async function getCompanyById(id: string): Promise<Company | null> {
  await ensureSchema();
  const [rows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT * FROM companies WHERE id = ?', [id]
  );
  return rows[0] ? rowToCompany(rows[0] as Record<string, unknown>) : null;
}

export async function getCompanyBySlug(slug: string): Promise<Company | null> {
  await ensureSchema();
  const [rows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT * FROM companies WHERE slug = ? AND isActive = 1', [slug]
  );
  return rows[0] ? rowToCompany(rows[0] as Record<string, unknown>) : null;
}

export async function getAllCompanies(): Promise<Company[]> {
  await ensureSchema();
  const [rows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT * FROM companies ORDER BY name ASC'
  );
  return (rows as Record<string, unknown>[]).map(rowToCompany);
}

export async function updateCompany(id: string, data: {
  name?: string;
  description?: string;
  primaryColor?: string;
  adminPasswordHash?: string;
  isActive?: boolean;
}): Promise<Company | null> {
  await ensureSchema();
  const fields: string[] = [];
  const values: unknown[] = [];

  if (data.name !== undefined)              { fields.push('name = ?');              values.push(data.name); }
  if (data.description !== undefined)       { fields.push('description = ?');       values.push(data.description); }
  if (data.primaryColor !== undefined)      { fields.push('primaryColor = ?');      values.push(data.primaryColor); }
  if (data.adminPasswordHash !== undefined) { fields.push('adminPasswordHash = ?'); values.push(data.adminPasswordHash); }
  if (data.isActive !== undefined)          { fields.push('isActive = ?');          values.push(data.isActive ? 1 : 0); }

  if (fields.length === 0) return getCompanyById(id);

  fields.push('updatedAt = ?');
  values.push(now(), id);

  await pool.query(`UPDATE companies SET ${fields.join(', ')} WHERE id = ?`, values);
  return getCompanyById(id);
}

export async function getCompanyStats(companyId: string) {
  await ensureSchema();
  const [[totRow]] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) as count FROM complaints WHERE companyId = ?', [companyId]
  );
  const [byStatus] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT status, COUNT(*) as count FROM complaints WHERE companyId = ? GROUP BY status', [companyId]
  );
  const [[recentRow]] = await pool.execute<mysql.RowDataPacket[]>(
    "SELECT COUNT(*) as count FROM complaints WHERE companyId = ? AND createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)",
    [companyId]
  );
  return {
    total: Number((totRow as Record<string, unknown>).count),
    byStatus: (byStatus as Record<string, unknown>[]).map(r => ({
      status: r.status as string,
      count: Number(r.count),
    })),
    recentCount: Number((recentRow as Record<string, unknown>).count),
  };
}

export async function getGlobalStats() {
  await ensureSchema();
  const [[totRow]] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) as count FROM complaints'
  );
  const [[compRow]] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) as count FROM companies WHERE isActive = 1'
  );
  const [[pendRow]] = await pool.execute<mysql.RowDataPacket[]>(
    "SELECT COUNT(*) as count FROM complaints WHERE status = 'pending'"
  );
  return {
    totalComplaints: Number((totRow as Record<string, unknown>).count),
    totalCompanies:  Number((compRow as Record<string, unknown>).count),
    pendingComplaints: Number((pendRow as Record<string, unknown>).count),
  };
}

// ---------------------------------------------------------------------------
// Complaint queries
// ---------------------------------------------------------------------------

export async function createComplaint(
  companyId: string,
  data: Omit<Complaint, 'id' | 'companyId' | 'trackingCode' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>
): Promise<Complaint> {
  await ensureSchema();
  const id = newId();
  const trackingCode = generateTrackingCode();
  const ts = now();

  await pool.execute(
    `INSERT INTO complaints
       (id, companyId, trackingCode, category, title, description, evidence, location, incidentDate, isAnonymous, contactEmail, status, adminNotes, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NULL, ?, ?)`,
    [
      id, companyId, trackingCode,
      data.category, data.title, data.description,
      data.evidence ?? null, data.location ?? null,
      data.incidentDate ?? null,
      data.isAnonymous ? 1 : 0,
      data.contactEmail ?? null,
      ts, ts,
    ]
  );

  await logAudit(id, 'created', null, 'pending');
  return (await getComplaintById(id))!;
}

export async function getComplaintById(id: string): Promise<Complaint | null> {
  await ensureSchema();
  const [rows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT * FROM complaints WHERE id = ?', [id]
  );
  return rows[0] ? rowToComplaint(rows[0] as Record<string, unknown>) : null;
}

export async function getComplaintByTrackingCode(
  companyId: string,
  trackingCode: string
): Promise<Complaint | null> {
  await ensureSchema();
  const [rows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT * FROM complaints WHERE companyId = ? AND trackingCode = ?',
    [companyId, trackingCode]
  );
  return rows[0] ? rowToComplaint(rows[0] as Record<string, unknown>) : null;
}

export async function getComplaintsByCompany(
  companyId: string,
  filters?: { status?: string; category?: string; search?: string }
): Promise<Complaint[]> {
  await ensureSchema();
  let query = 'SELECT * FROM complaints WHERE companyId = ?';
  const params: unknown[] = [companyId];

  if (filters?.status) {
    query += ' AND status = ?'; params.push(filters.status);
  }
  if (filters?.category) {
    query += ' AND category = ?'; params.push(filters.category);
  }
  if (filters?.search) {
    query += ' AND (title LIKE ? OR description LIKE ? OR trackingCode LIKE ?)';
    const term = `%${filters.search}%`;
    params.push(term, term, term);
  }
  query += ' ORDER BY createdAt DESC';

  const [rows] = await pool.query<mysql.RowDataPacket[]>(query, params);
  return (rows as Record<string, unknown>[]).map(rowToComplaint);
}

export async function updateComplaintStatus(
  id: string,
  status: Complaint['status'],
  adminNotes?: string
): Promise<Complaint | null> {
  await ensureSchema();
  const existing = await getComplaintById(id);
  if (!existing) return null;

  await pool.execute(
    'UPDATE complaints SET status = ?, adminNotes = ?, updatedAt = ? WHERE id = ?',
    [status, adminNotes ?? existing.adminNotes, now(), id]
  );

  await logAudit(id, 'status_changed', existing.status, status);
  return getComplaintById(id);
}

export async function getAuditLog(complaintId: string) {
  await ensureSchema();
  const [rows] = await pool.execute<mysql.RowDataPacket[]>(
    'SELECT * FROM audit_log WHERE complaintId = ? ORDER BY createdAt ASC',
    [complaintId]
  );
  return (rows as Record<string, unknown>[]).map(r => ({
    id:          Number(r.id),
    complaintId: r.complaintId as string,
    action:      r.action as string,
    oldStatus:   (r.oldStatus as string | null) ?? null,
    newStatus:   (r.newStatus as string | null) ?? null,
    performedBy: r.performedBy as string,
    createdAt:   String(r.createdAt),
  }));
}

async function logAudit(
  complaintId: string,
  action: string,
  oldStatus: string | null,
  newStatus: string | null
): Promise<void> {
  await pool.execute(
    `INSERT INTO audit_log (complaintId, action, oldStatus, newStatus, performedBy, createdAt)
     VALUES (?, ?, ?, ?, 'admin', ?)`,
    [complaintId, action, oldStatus, newStatus, now()]
  );
}
