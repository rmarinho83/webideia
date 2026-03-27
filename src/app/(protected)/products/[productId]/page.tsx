import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatStock } from "@/lib/utils";
import SerialNumbersManager from "@/components/serial-numbers/SerialNumbersManager";
import { SerialNumberRecord } from "@/types";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: { productId: string };
}) {
  const id = parseInt(params.productId);
  if (isNaN(id)) notFound();

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      serialNumbers: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!product) notFound();

  const serials: SerialNumberRecord[] = product.serialNumbers.map((s) => ({
    ...s,
    status: s.status as SerialNumberRecord["status"],
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/products" className="hover:text-gray-900 transition-colors">
          Produtos
        </Link>
        <span>/</span>
        <span className="text-gray-900">{product.name}</span>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-gray-900">{product.name}</h1>
            {product.reference && (
              <p className="text-sm font-mono text-gray-500">Ref: {product.reference}</p>
            )}
            {product.description && (
              <p className="text-sm text-gray-600 mt-2">{product.description}</p>
            )}
          </div>
          <div className="text-right flex-shrink-0">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                product.stockQuantity <= 0
                  ? "bg-red-100 text-red-700"
                  : product.stockQuantity < 5
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {formatStock(product.stockQuantity)} {product.unit ?? "un"}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Categoria</p>
            <p className="font-medium text-gray-900">{product.category ?? "—"}</p>
          </div>
          <div>
            <p className="text-gray-500">Unidade</p>
            <p className="font-medium text-gray-900">{product.unit ?? "—"}</p>
          </div>
          <div>
            <p className="text-gray-500">ID Moloni</p>
            <p className="font-medium text-gray-900 font-mono">{product.moloniId}</p>
          </div>
          <div>
            <p className="text-gray-500">Última sincronização</p>
            <p className="font-medium text-gray-900">{formatDate(product.lastSyncedAt)}</p>
          </div>
        </div>
      </div>

      <SerialNumbersManager productId={product.id} initialSerials={serials} />
    </div>
  );
}
