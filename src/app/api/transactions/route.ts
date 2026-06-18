import { NextRequest, NextResponse } from "next/server";
import {
  getTransactions,
  createTransaction,
} from "@/lib/queries";
import { initDb, seedDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  initDb();
  seedDb();

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") || undefined;
  const type = searchParams.get("type") || undefined;
  const category = searchParams.get("category") || undefined;
  const search = searchParams.get("search") || undefined;

  const transactions = getTransactions(month, type, category, search);
  return NextResponse.json(transactions);
}

export async function POST(request: NextRequest) {
  initDb();
  seedDb();

  const body = await request.json();
  const { type, amount, category, description, date } = body;

  if (!type || !amount || !category || !date) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  const transaction = createTransaction({
    type,
    amount: parseFloat(amount),
    category,
    description: description || "",
    date,
  });

  return NextResponse.json(transaction, { status: 201 });
}
