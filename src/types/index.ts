export type SerialStatus = "AVAILABLE" | "ASSIGNED" | "RETIRED";
export type SyncStatus = "RUNNING" | "SUCCESS" | "FAILED";

export interface ProductWithCount {
  id: number;
  moloniId: number;
  reference: string | null;
  name: string;
  description: string | null;
  stockQuantity: number;
  unit: string | null;
  category: string | null;
  imageUrl: string | null;
  lastSyncedAt: string;
  createdAt: string;
  updatedAt: string;
  _count: { serialNumbers: number };
}

export interface SerialNumberRecord {
  id: number;
  serial: string;
  productId: number;
  notes: string | null;
  assignedTo: string | null;
  status: SerialStatus;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SyncLogRecord {
  id: number;
  startedAt: string;
  finishedAt: string | null;
  status: SyncStatus;
  productsFound: number | null;
  productsUpserted: number | null;
  errorMessage: string | null;
  triggeredBy: string | null;
}
