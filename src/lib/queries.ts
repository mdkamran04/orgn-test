import { getDb, initDb, seedDb, type Transaction } from "./db";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";

export function getTransactions(
  month?: string,
  type?: string,
  category?: string,
  search?: string
): Transaction[] {
  initDb();
  seedDb();
  const db = getDb();

  let query = "SELECT * FROM transactions WHERE 1=1";
  const params: (string | number)[] = [];

  if (month) {
    query += " AND date LIKE ?";
    params.push(`${month}%`);
  }
  if (type && type !== "all") {
    query += " AND type = ?";
    params.push(type);
  }
  if (category && category !== "all") {
    query += " AND category = ?";
    params.push(category);
  }
  if (search) {
    query += " AND description LIKE ?";
    params.push(`%${search}%`);
  }

  query += " ORDER BY date DESC, id DESC";

  return db.prepare(query).all(...params) as Transaction[];
}

export function getTransactionById(id: number): Transaction | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM transactions WHERE id = ?").get(id) as Transaction | undefined;
}

export function createTransaction(data: Omit<Transaction, "id" | "created_at">): Transaction {
  const db = getDb();
  const result = db.prepare(
    "INSERT INTO transactions (type, amount, category, description, date) VALUES (?, ?, ?, ?, ?)"
  ).run(data.type, data.amount, data.category, data.description, data.date);

  return getTransactionById(result.lastInsertRowid as number)!;
}

export function updateTransaction(
  id: number,
  data: Omit<Transaction, "id" | "created_at">
): Transaction | undefined {
  const db = getDb();
  db.prepare(
    "UPDATE transactions SET type = ?, amount = ?, category = ?, description = ?, date = ? WHERE id = ?"
  ).run(data.type, data.amount, data.category, data.description, data.date, id);

  return getTransactionById(id);
}

export function deleteTransaction(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
  return result.changes > 0;
}

export function getSummary(month?: string) {
  const db = getDb();
  const now = new Date();
  const currentMonth = month || format(now, "yyyy-MM");

  const income = (db
    .prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income' AND date LIKE ?")
    .get(`${currentMonth}%`) as { total: number }).total;

  const expenses = (db
    .prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense' AND date LIKE ?")
    .get(`${currentMonth}%`) as { total: number }).total;

  const savings = income - expenses;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  return { income, expenses, savings, savingsRate };
}

export function getCategoryBreakdown(month?: string) {
  const db = getDb();
  const currentMonth = month || format(new Date(), "yyyy-MM");

  return db
    .prepare(
      "SELECT category, SUM(amount) as total FROM transactions WHERE type = 'expense' AND date LIKE ? GROUP BY category ORDER BY total DESC"
    )
    .all(`${currentMonth}%`) as { category: string; total: number }[];
}

export function getMonthlyTrends(months: number = 6) {
  const db = getDb();
  const now = new Date();
  const results: { month: string; income: number; expenses: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(now, i);
    const monthStr = format(date, "yyyy-MM");
    const monthLabel = format(date, "MMM");

    const income = (db
      .prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income' AND date LIKE ?")
      .get(`${monthStr}%`) as { total: number }).total;

    const expenses = (db
      .prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense' AND date LIKE ?")
      .get(`${monthStr}%`) as { total: number }).total;

    results.push({ month: monthLabel, income, expenses });
  }

  return results;
}

export function getRecentTransactions(limit: number = 5): Transaction[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM transactions ORDER BY date DESC, id DESC LIMIT ?")
    .all(limit) as Transaction[];
}

export function getAIInsights(): string[] {
  const db = getDb();
  const now = new Date();
  const currentMonth = format(now, "yyyy-MM");
  const lastMonth = format(subMonths(now, 1), "yyyy-MM");

  const insights: string[] = [];

  // Current month category breakdown
  const currentCategories = db
    .prepare(
      "SELECT category, SUM(amount) as total FROM transactions WHERE type = 'expense' AND date LIKE ? GROUP BY category ORDER BY total DESC"
    )
    .all(`${currentMonth}%`) as { category: string; total: number }[];

  if (currentCategories.length > 0) {
    const topCategory = currentCategories[0];
    insights.push(
      `You spent the most on ${topCategory.category} this month ($${topCategory.total.toFixed(2)}).`
    );
  }

  // Compare with last month
  const lastMonthCategories = db
    .prepare(
      "SELECT category, SUM(amount) as total FROM transactions WHERE type = 'expense' AND date LIKE ? GROUP BY category ORDER BY total DESC"
    )
    .all(`${lastMonth}%`) as { category: string; total: number }[];

  const lastMonthMap = new Map(lastMonthCategories.map((c) => [c.category, c.total]));

  let fastestGrowing = "";
  let maxGrowth = 0;
  currentCategories.forEach((cat) => {
    const prev = lastMonthMap.get(cat.category) || 0;
    if (prev > 0) {
      const growth = ((cat.total - prev) / prev) * 100;
      if (growth > maxGrowth) {
        maxGrowth = growth;
        fastestGrowing = cat.category;
      }
    }
  });

  if (fastestGrowing) {
    insights.push(
      `${fastestGrowing} spending increased by ${maxGrowth.toFixed(1)}% compared to last month.`
    );
  }

  // Savings analysis
  const summary = getSummary(currentMonth);
  if (summary.savingsRate >= 20) {
    insights.push(
      `Great savings rate of ${summary.savingsRate.toFixed(1)}%! You're on track for your financial goals.`
    );
  } else if (summary.savingsRate > 0) {
    insights.push(
      `Your savings rate is ${summary.savingsRate.toFixed(1)}%. Consider reducing discretionary spending to reach 20%.`
    );
  } else {
    insights.push(
      `Warning: You're spending more than you earn this month. Review your expenses immediately.`
    );
  }

  // Budget suggestion
  const avgExpenses = currentCategories.reduce((sum, c) => sum + c.total, 0);
  if (avgExpenses > 0) {
    insights.push(
      `Suggested budget for next month: $${(summary.income * 0.8).toFixed(0)} total expenses, $${(summary.income * 0.2).toFixed(0)} savings target.`
    );
  }

  // Category-specific suggestion
  if (currentCategories.length >= 2) {
    const secondCategory = currentCategories[1];
    insights.push(
      `Consider setting a $${(secondCategory.total * 0.9).toFixed(0)} cap on ${secondCategory.category} to optimize your spending.`
    );
  }

  return insights;
}
