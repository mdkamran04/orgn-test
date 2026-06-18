import { NextRequest, NextResponse } from "next/server";
import {
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from "@/lib/queries";
import { initDb, seedDb } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  initDb();
  seedDb();

  const { id } = await params;
  const body = await request.json();
  const { type, amount, category, description, date } = body;

  if (!type || !amount || !category || !date) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  const transaction = updateTransaction(parseInt(id), {
    type,
    amount: parseFloat(amount),
    category,
    description: description || "",
    date,
  });

  if (!transaction) {
    return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
  }

  return NextResponse.json(transaction);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  initDb();
  seedDb();

  const { id } = await params;
  const success = deleteTransaction(parseInt(id));

  if (!success) {
    return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
