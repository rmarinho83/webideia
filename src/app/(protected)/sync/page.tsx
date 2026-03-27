import { prisma } from "@/lib/prisma";
import SyncButton from "@/components/sync/SyncButton";
import SyncLogTable from "@/components/sync/SyncLogTable";
import { SyncLogRecord } from "@/types";

export const dynamic = "force-dynamic";

export default async function SyncPage() {
  const logs = await prisma.syncLog.findMany({
    orderBy: { startedAt: "desc" },
    take: 50,
  });

  const logsData: SyncLogRecord[] = logs.map((l) => ({
    ...l,
    status: l.status as SyncLogRecord["status"],
    startedAt: l.startedAt.toISOString(),
    finishedAt: l.finishedAt?.toISOString() ?? null,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sincronização</h1>
          <p className="text-sm text-gray-500">Histórico de sincronizações com o Moloni</p>
        </div>
        <SyncButton />
      </div>
      <SyncLogTable logs={logsData} />
    </div>
  );
}
