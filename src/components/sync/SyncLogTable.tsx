import { SyncLogRecord, SyncStatus } from "@/types";
import { formatDate } from "@/lib/utils";

const STATUS_LABELS: Record<SyncStatus, string> = {
  RUNNING: "A correr",
  SUCCESS: "Sucesso",
  FAILED: "Erro",
};

const STATUS_COLORS: Record<SyncStatus, string> = {
  RUNNING: "bg-yellow-100 text-yellow-700",
  SUCCESS: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
};

interface SyncLogTableProps {
  logs: SyncLogRecord[];
}

export default function SyncLogTable({ logs }: SyncLogTableProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
        Nenhuma sincronização realizada.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Estado</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Início</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Fim</th>
            <th className="text-right px-4 py-3 font-medium text-gray-600">Produtos</th>
            <th className="text-right px-4 py-3 font-medium text-gray-600">Atualizados</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Por</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Erro</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[log.status]}`}>
                  {STATUS_LABELS[log.status]}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600 text-xs">{formatDate(log.startedAt)}</td>
              <td className="px-4 py-3 text-gray-600 text-xs">{formatDate(log.finishedAt)}</td>
              <td className="px-4 py-3 text-right text-gray-700">{log.productsFound ?? "—"}</td>
              <td className="px-4 py-3 text-right text-gray-700">{log.productsUpserted ?? "—"}</td>
              <td className="px-4 py-3 text-gray-500 text-xs">{log.triggeredBy ?? "—"}</td>
              <td className="px-4 py-3 text-red-600 text-xs max-w-xs truncate">
                {log.errorMessage ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
