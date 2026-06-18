import { NextResponse } from "next/server";
import { getMonthlyTrends } from "@/lib/queries";
import { initDb, seedDb } from "@/lib/db";

export async function GET() {
  initDb();
  seedDb();

  const trends = getMonthlyTrends(6);
  return NextResponse.json(trends);
}
