import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb, seedDb } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  initDb();
  seedDb();

  const { id } = await params;
  const body = await request.json();
  const { amount } = body;

  if (!amount) {
    return NextResponse.json({ error: "Missing amount" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("UPDATE budgets SET amount = ? WHERE id = ?").run(
    parseFloat(amount),
    parseInt(id)
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  initDb();
  seedDb();

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM budgets WHERE id = ?").run(parseInt(id));

  return NextResponse.json({ success: true });
}
