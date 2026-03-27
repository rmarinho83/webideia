import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  serial: z.string().min(1).max(255).optional(),
  notes: z.string().max(2000).nullable().optional(),
  assignedTo: z.string().max(255).nullable().optional(),
  status: z.enum(["AVAILABLE", "ASSIGNED", "RETIRED"]).optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: { serialId: string } }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = parseInt(params.serialId);
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const record = await prisma.serialNumber.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // If serial is changing, check uniqueness
  if (parsed.data.serial && parsed.data.serial !== record.serial) {
    const conflict = await prisma.serialNumber.findUnique({
      where: {
        serial_productId: { serial: parsed.data.serial, productId: record.productId },
      },
    });
    if (conflict) {
      return NextResponse.json(
        { error: "Serial number already exists for this product" },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.serialNumber.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { serialId: string } }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = parseInt(params.serialId);
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const record = await prisma.serialNumber.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.serialNumber.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
