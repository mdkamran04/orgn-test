import { NextResponse } from "next/server";
import { getRecentTransactions } from "@/lib/queries";
import { initDb, seedDb } from "@/lib/db";

export async function GET() {
  initDb();
  seedDb();

  const recent = getRecentTransactions(10);
  return NextResponse.json(recent);
}
