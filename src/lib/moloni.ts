const MOLONI_BASE = "https://api.moloni.pt/v1";

export interface MoloniProduct {
  product_id: number;
  reference: string | null;
  name: string;
  description: string | null;
  unit_name: string | null;
  category_name: string | null;
  image: string | null;
}

export interface MoloniStock {
  stock: number;
}

async function getAccessToken(): Promise<string> {
  const params = new URLSearchParams({
    grant_type: "password",
    client_id: process.env.MOLONI_CLIENT_ID!,
    client_secret: process.env.MOLONI_CLIENT_SECRET!,
    username: process.env.MOLONI_USERNAME!,
    password: process.env.MOLONI_PASSWORD!,
  });

  const res = await fetch(`${MOLONI_BASE}/grant/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });

  if (!res.ok) {
    throw new Error(`Moloni auth failed: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error(`Moloni auth: no access_token in response`);
  }
  return data.access_token as string;
}

async function getAllProducts(
  token: string,
  companyId: string
): Promise<MoloniProduct[]> {
  const pageSize = 50;
  let offset = 0;
  const all: MoloniProduct[] = [];

  while (true) {
    const url = `${MOLONI_BASE}/products/getAll/?company_id=${companyId}&access_token=${token}&qty=${pageSize}&offset=${offset}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(`Moloni getAll failed: ${res.status}`);
    }

    const data = await res.json();

    // Moloni returns 0 (integer) when there are no results
    if (!Array.isArray(data) || data.length === 0) break;

    all.push(...data);
    if (data.length < pageSize) break;
    offset += pageSize;
  }

  return all;
}

async function getProductStock(
  token: string,
  companyId: string,
  productId: number
): Promise<number> {
  const url = `${MOLONI_BASE}/products/getStock/?company_id=${companyId}&product_id=${productId}&access_token=${token}`;
  const res = await fetch(url);

  if (!res.ok) return 0;

  const data = await res.json();
  if (Array.isArray(data) && data.length > 0) {
    return Number(data[0]?.stock ?? 0);
  }
  return 0;
}

async function getStockBatch(
  token: string,
  companyId: string,
  productIds: number[]
): Promise<Map<number, number>> {
  const BATCH_SIZE = 10;
  const result = new Map<number, number>();

  for (let i = 0; i < productIds.length; i += BATCH_SIZE) {
    const batch = productIds.slice(i, i + BATCH_SIZE);
    const stocks = await Promise.all(
      batch.map((id) => getProductStock(token, companyId, id))
    );
    batch.forEach((id, idx) => result.set(id, stocks[idx]));
  }

  return result;
}

export const moloni = {
  getAccessToken,
  getAllProducts,
  getProductStock,
  getStockBatch,
};
