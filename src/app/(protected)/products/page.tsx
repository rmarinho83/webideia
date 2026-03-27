import SyncButton from "@/components/sync/SyncButton";
import ProductsClient from "@/components/products/ProductsClient";

export const dynamic = "force-dynamic";

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-sm text-gray-500">Stock sincronizado do Moloni</p>
        </div>
        <SyncButton />
      </div>
      <ProductsClient />
    </div>
  );
}
