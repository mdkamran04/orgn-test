"use client";

import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import { Pencil, Check, X, AlertTriangle } from "lucide-react";

interface Budget {
  id: number;
  category: string;
  amount: number;
  month: string;
  spent: number;
}

const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Other",
];

export default function BudgetsClient() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [newCategory, setNewCategory] = useState("Food");
  const [newAmount, setNewAmount] = useState("");

  useEffect(() => {
    fetchBudgets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const fetchBudgets = async () => {
    const res = await fetch(`/api/budgets?month=${month}`);
    setBudgets(await res.json());
  };

  const handleAddBudget = async () => {
    if (!newAmount || parseFloat(newAmount) <= 0) return;
    await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: newCategory,
        amount: parseFloat(newAmount),
        month,
      }),
    });
    setNewAmount("");
    fetchBudgets();
  };

  const handleUpdateBudget = async (id: number) => {
    if (!editAmount || parseFloat(editAmount) <= 0) return;
    await fetch(`/api/budgets/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseFloat(editAmount) }),
    });
    setEditingId(null);
    setEditAmount("");
    fetchBudgets();
  };

  const handleDeleteBudget = async (id: number) => {
    await fetch(`/api/budgets/${id}`, { method: "DELETE" });
    fetchBudgets();
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overallPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const existingCategories = budgets.map((b) => b.category);
  const availableCategories = CATEGORIES.filter(
    (c) => !existingCategories.includes(c)
  );

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1
              className="text-3xl md:text-4xl text-white"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Budgets
            </h1>
            <p className="text-white/40 text-sm mt-1">
              Manage your spending limits
            </p>
          </div>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white/25 transition"
          />
        </div>

        {/* Overall Summary */}
        <div className="glass-card p-6 mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-white/60 text-sm">Overall Budget Usage</span>
            <span className="text-white/90 font-medium">
              ${totalSpent.toFixed(0)} / ${totalBudget.toFixed(0)}
            </span>
          </div>
          <div className="h-3 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                overallPercent > 100
                  ? "bg-rose-500"
                  : overallPercent > 80
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${Math.min(overallPercent, 100)}%` }}
            />
          </div>
          <p className="text-xs text-white/30 mt-2">
            {overallPercent > 100
              ? "⚠️ You've exceeded your total budget!"
              : `${(100 - overallPercent).toFixed(0)}% of your budget remaining`}
          </p>
        </div>

        {/* Budget List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {budgets.map((budget) => {
            const percent =
              budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
            const isOver = percent > 100;
            const isNear = percent > 80;

            return (
              <div key={budget.id} className="glass-card p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h4 className="text-white font-medium">{budget.category}</h4>
                    {isOver && (
                      <AlertTriangle size={14} className="text-rose-400" />
                    )}
                  </div>
                  {editingId === budget.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-24 bg-white/10 border border-white/20 rounded px-2 py-1 text-sm text-white"
                      />
                      <button
                        onClick={() => handleUpdateBudget(budget.id)}
                        className="p-1 rounded bg-emerald-500/20 text-emerald-400"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 rounded bg-white/10 text-white/60"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-white/60 text-sm">
                        ${budget.amount.toFixed(0)}
                      </span>
                      <button
                        onClick={() => {
                          setEditingId(budget.id);
                          setEditAmount(budget.amount.toString());
                        }}
                        className="p-1 rounded bg-white/5 text-white/40 hover:bg-white/10 transition"
                      >
                        <Pencil size={12} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isOver
                        ? "bg-rose-500"
                        : isNear
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(percent, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span
                    className={`${isOver ? "text-rose-400" : "text-white/40"}`}
                  >
                    ${budget.spent.toFixed(0)} spent
                  </span>
                  <span className="text-white/30">{percent.toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Budget */}
        {availableCategories.length > 0 && (
          <div className="glass-card p-6">
            <h3
              className="text-lg text-white mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Add Budget
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white appearance-none cursor-pointer focus:outline-none focus:border-white/25 transition"
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c} className="bg-black">
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                placeholder="Budget amount"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/25 transition"
              />
              <button
                onClick={handleAddBudget}
                className="liquid-glass-btn rounded-xl px-6 py-2.5 text-sm"
              >
                Add Budget
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
