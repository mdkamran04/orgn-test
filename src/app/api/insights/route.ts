import { NextRequest, NextResponse } from "next/server";
import { getAIInsights, getSummary, getCategoryBreakdown, getMonthlyTrends } from "@/lib/queries";
import { initDb, seedDb } from "@/lib/db";

export async function GET() {
  initDb();
  seedDb();

  const insights = getAIInsights();
  return NextResponse.json(insights);
}

export async function POST(request: NextRequest) {
  initDb();
  seedDb();

  const body = await request.json();
  const question = (body.question || "").toLowerCase();

  let answer = "";

  const summary = getSummary();
  const categories = getCategoryBreakdown();
  const trends = getMonthlyTrends(6);

  if (question.includes("most") && question.includes("spend")) {
    if (categories.length > 0) {
      const top = categories[0];
      answer = `You spent the most on ${top.category} this month — $${top.total.toFixed(2)}. This represents ${((top.total / summary.expenses) * 100).toFixed(0)}% of your total expenses.`;
    } else {
      answer = "No expense data available for this month.";
    }
  } else if (question.includes("increasing") || question.includes("fastest") || question.includes("growing")) {
    if (trends.length >= 2) {
      const last = trends[trends.length - 1];
      const prev = trends[trends.length - 2];
      if (prev.expenses > 0) {
        const change = ((last.expenses - prev.expenses) / prev.expenses * 100);
        answer = change > 0
          ? `Your expenses increased by ${change.toFixed(1)}% compared to last month. Consider reviewing your recent spending for areas to cut back.`
          : `Your expenses actually decreased by ${Math.abs(change).toFixed(1)}% compared to last month. Great job!`;
      } else {
        answer = "Insufficient data to determine the fastest growing category.";
      }
    } else {
      answer = "Need at least 2 months of data to identify spending trends.";
    }
  } else if (question.includes("budget") || question.includes("suggest")) {
    const suggestedBudget = summary.income * 0.8;
    answer = `Based on your income of $${summary.income.toFixed(2)}, I suggest a total budget of $${suggestedBudget.toFixed(2)} for expenses, leaving $${(summary.income - suggestedBudget).toFixed(2)} for savings (20% savings rate).`;
    if (categories.length > 0) {
      answer += ` Your biggest expense category is ${categories[0].category}, so allocate around $${(categories[0].total * 0.95).toFixed(0)} there.`;
    }
  } else {
    answer = `Based on your financial data: Income is $${summary.income.toFixed(2)}, expenses are $${summary.expenses.toFixed(2)}, and your savings rate is ${summary.savingsRate.toFixed(1)}%. ${summary.savingsRate >= 20 ? "You're saving well!" : "Try to improve your savings rate to at least 20%."}`;
  }

  return NextResponse.json({ answer });
}
