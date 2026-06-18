import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb, seedDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  initDb();
  seedDb();

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") || new Date().toISOString().slice(0, 7);
  const db = getDb();

  const budgets = db
    .prepare("SELECT * FROM budgets WHERE month = ? ORDER BY category")
    .all(month) as { id: number; category: string; amount: number; month: string }[];

  // Calculate spent for each budget category
  const budgetWithSpent = budgets.map((b) => {
    const spent = (db
      .prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense' AND category = ? AND date LIKE ?"
      )
      .get(b.category, `${month}%`) as { total: number }).total;

    return { ...b, spent };
  });

  return NextResponse.json(budgetWithSpent);
}

export async function POST(request: NextRequest) {
  initDb();
  seedDb();

  const body = await request.json();
  const { category, amount, month } = body;

  if (!category || !amount || !month) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    "INSERT OR REPLACE INTO budgets (category, amount, month) VALUES (?, ?, ?)"
  ).run(category, parseFloat(amount), month);

  return NextResponse.json({ success: true }, { status: 201 });
}
