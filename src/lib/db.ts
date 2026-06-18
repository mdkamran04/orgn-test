import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "velorah.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
  }
  return db;
}

export interface Transaction {
  id: number;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
}

export interface Budget {
  id: number;
  category: string;
  amount: number;
  month: string;
  created_at: string;
}

export function initDb() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      month TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(category, month)
    );
  `);
}

export function seedDb() {
  const db = getDb();

  const count = db.prepare("SELECT COUNT(*) as count FROM transactions").get() as { count: number };
  if (count.count > 0) return;

  const insertTransaction = db.prepare(
    "INSERT INTO transactions (type, amount, category, description, date) VALUES (?, ?, ?, ?, ?)"
  );

  const now = new Date();
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toISOString().slice(0, 7));
  }

  const categories = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Other"];

  const expenseDescriptions: Record<string, string[]> = {
    Food: ["Grocery store", "Restaurant dinner", "Coffee shop", "Takeout lunch", "Farmer's market"],
    Transport: ["Gas station", "Uber ride", "Bus pass", "Car maintenance", "Parking fee"],
    Shopping: ["Amazon order", "Clothing store", "Electronics", "Home decor", "Books"],
    Bills: ["Electric bill", "Internet bill", "Water bill", "Phone bill", "Insurance premium"],
    Entertainment: ["Netflix subscription", "Movie tickets", "Concert", "Gaming", "Spotify"],
    Health: ["Pharmacy", "Gym membership", "Doctor visit", "Supplements", "Dental checkup"],
    Other: ["Charity donation", "Gift purchase", "Pet supplies", "Education course", "Miscellaneous"],
  };

  const incomeDescriptions = ["Salary", "Freelance project", "Investment return", "Bonus", "Side gig"];

  const seed = db.transaction(() => {
    months.forEach((month, monthIdx) => {
      // Add income for each month
      const incomeDesc = incomeDescriptions[monthIdx % incomeDescriptions.length];
      const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
      insertTransaction.run("income", 4500 + Math.floor(Math.random() * 1000), "Income", incomeDesc, `${month}-${day}`);

      if (monthIdx % 2 === 0) {
        insertTransaction.run("income", 800 + Math.floor(Math.random() * 400), "Income", "Freelance project", `${month}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, "0")}`);
      }

      // Add expenses for each month
      categories.forEach((cat) => {
        const numExpenses = Math.floor(Math.random() * 3) + 1;
        for (let j = 0; j < numExpenses; j++) {
          const descs = expenseDescriptions[cat];
          const desc = descs[Math.floor(Math.random() * descs.length)];
          const expDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
          const amounts: Record<string, [number, number]> = {
            Food: [15, 120],
            Transport: [10, 80],
            Shopping: [25, 200],
            Bills: [50, 300],
            Entertainment: [10, 60],
            Health: [20, 150],
            Other: [10, 100],
          };
          const [min, max] = amounts[cat];
          const amount = Math.floor(Math.random() * (max - min) + min);
          insertTransaction.run("expense", amount, cat, desc, `${month}-${expDay}`);
        }
      });
    });

    // Add budgets
    const insertBudget = db.prepare(
      "INSERT INTO budgets (category, amount, month) VALUES (?, ?, ?)"
    );
    const currentMonth = now.toISOString().slice(0, 7);
    const budgetAmounts: Record<string, number> = {
      Food: 500,
      Transport: 200,
      Shopping: 300,
      Bills: 400,
      Entertainment: 150,
      Health: 200,
      Other: 100,
    };
    categories.forEach((cat) => {
      insertBudget.run(cat, budgetAmounts[cat], currentMonth);
    });
  });

  seed();
}
