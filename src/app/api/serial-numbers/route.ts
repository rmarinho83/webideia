import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  productId: z.number().int().positive(),
  serial: z.string().min(1).max(255),
  notes: z.string().max(2000).optional(),
  assignedTo: z.string().max(255).optional(),
  status: z.enum(["AVAILABLE", "ASSIGNED", "RETIRED"]).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { productId, serial, notes, assignedTo, status } = parsed.data;

  // Check product exists
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Check uniqueness
  const existing = await prisma.serialNumber.findUnique({
    where: { serial_productId: { serial, productId: productId } },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Serial number already exists for this product" },
      { status: 409 }
    );
  }

  const record = await prisma.serialNumber.create({
    data: {
      serial,
      productId,
      notes,
      assignedTo,
      status: status ?? "AVAILABLE",
      createdBy: session.user.email ?? null,
    },
  });

  return NextResponse.json(record, { status: 201 });
}
