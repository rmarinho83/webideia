export type ComplaintStatus =
  | 'pending'
  | 'in_review'
  | 'investigating'
  | 'resolved'
  | 'closed';

export type ComplaintCategory =
  | 'corruption'
  | 'fraud'
  | 'harassment'
  | 'discrimination'
  | 'data_breach'
  | 'environmental'
  | 'financial'
  | 'safety'
  | 'other';

export interface Company {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  primaryColor: string;
  adminPasswordHash: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Complaint {
  id: string;
  companyId: string;
  trackingCode: string;
  category: ComplaintCategory;
  title: string;
  description: string;
  evidence: string | null;
  location: string | null;
  incidentDate: string | null;
  isAnonymous: boolean;
  contactEmail: string | null;
  status: ComplaintStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export const STATUS_LABELS: Record<ComplaintStatus, string> = {
  pending:       'Pendente',
  in_review:     'Em Análise',
  investigating: 'Em Investigação',
  resolved:      'Resolvida',
  closed:        'Encerrada',
};

export const STATUS_COLORS: Record<ComplaintStatus, string> = {
  pending:       'bg-yellow-100 text-yellow-800 border-yellow-200',
  in_review:     'bg-blue-100 text-blue-800 border-blue-200',
  investigating: 'bg-purple-100 text-purple-800 border-purple-200',
  resolved:      'bg-green-100 text-green-800 border-green-200',
  closed:        'bg-gray-100 text-gray-800 border-gray-200',
};

export const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  corruption:    'Corrupção',
  fraud:         'Fraude',
  harassment:    'Assédio',
  discrimination:'Discriminação',
  data_breach:   'Violação de Dados',
  environmental: 'Irregularidade Ambiental',
  financial:     'Irregularidade Financeira',
  safety:        'Segurança no Trabalho',
  other:         'Outro',
};

// Reserved slugs that cannot be used by companies
export const RESERVED_SLUGS = ['admin', 'api', 'www', '_next', 'static', 'public'];
