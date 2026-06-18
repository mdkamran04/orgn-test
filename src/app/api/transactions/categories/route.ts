import { NextRequest, NextResponse } from "next/server";
import { getCategoryBreakdown } from "@/lib/queries";
import { initDb, seedDb } from "@/lib/db";

export async function GET(request: NextRequest) {
  initDb();
  seedDb();

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") || undefined;

  const categories = getCategoryBreakdown(month);
  return NextResponse.json(categories);
}
