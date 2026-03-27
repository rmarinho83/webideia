import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { moloni } from "@/lib/moloni";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Prevent concurrent syncs
  const running = await prisma.syncLog.findFirst({
    where: { status: "RUNNING" },
  });
  if (running) {
    return NextResponse.json(
      { error: "Sync already in progress" },
      { status: 409 }
    );
  }

  const log = await prisma.syncLog.create({
    data: {
      status: "RUNNING",
      triggeredBy: session.user.email ?? undefined,
    },
  });

  const start = Date.now();

  try {
    const companyId = process.env.MOLONI_COMPANY_ID!;
    const token = await moloni.getAccessToken();
    const products = await moloni.getAllProducts(token, companyId);

    const productIds = products.map((p) => p.product_id);
    const stockMap = await moloni.getStockBatch(token, companyId, productIds);

    let upserted = 0;
    for (const p of products) {
      await prisma.product.upsert({
        where: { moloniId: p.product_id },
        update: {
          reference: p.reference ?? null,
          name: p.name,
          description: p.description ?? null,
          stockQuantity: stockMap.get(p.product_id) ?? 0,
          unit: p.unit_name ?? null,
          category: p.category_name ?? null,
          imageUrl: p.image ?? null,
          lastSyncedAt: new Date(),
        },
        create: {
          moloniId: p.product_id,
          reference: p.reference ?? null,
          name: p.name,
          description: p.description ?? null,
          stockQuantity: stockMap.get(p.product_id) ?? 0,
          unit: p.unit_name ?? null,
          category: p.category_name ?? null,
          imageUrl: p.image ?? null,
        },
      });
      upserted++;
    }

    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status: "SUCCESS",
        finishedAt: new Date(),
        productsFound: products.length,
        productsUpserted: upserted,
      },
    });

    return NextResponse.json({
      success: true,
      productsFound: products.length,
      productsUpserted: upserted,
      durationMs: Date.now() - start,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status: "FAILED",
        finishedAt: new Date(),
        errorMessage: message,
      },
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
