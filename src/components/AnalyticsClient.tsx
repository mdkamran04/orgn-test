"use client";

import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid, Legend } from "recharts";

interface CategoryBreakdown {
  category: string;
  total: number;
}

interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
}

interface Transaction {
  id: number;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
}

const COLORS = ["#34d399", "#60a5fa", "#a78bfa", "#fbbf24", "#f472b6", "#22d3ee", "#9ca3af"];

export default function AnalyticsClient() {
  const [categoryData, setCategoryData] = useState<CategoryBreakdown[]>([]);
  const [trends, setTrends] = useState<MonthlyTrend[]>([]);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [savingsRate, setSavingsRate] = useState(0);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [insights, setInsights] = useState<string[]>([]);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");

  useEffect(() => {
    fetchCategoryData();
    fetchTrends();
    fetchRecent();
    fetchSavingsRate();
    fetchInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const fetchCategoryData = async () => {
    const res = await fetch(`/api/transactions/categories?month=${month}`);
    setCategoryData(await res.json());
  };

  const fetchTrends = async () => {
    const res = await fetch(`/api/transactions/trends`);
    setTrends(await res.json());
  };

  const fetchRecent = async () => {
    const res = await fetch(`/api/transactions?month=${month}`);
    const data = await res.json();
    setRecent(data.slice(0, 8));
  };

  const fetchSavingsRate = async () => {
    const res = await fetch(`/api/transactions/summary?month=${month}`);
    const data = await res.json();
    setSavingsRate(data.savingsRate);
  };

  const fetchInsights = async () => {
    const res = await fetch(`/api/insights`);
    setInsights(await res.json());
  };

  const handleAiQuestion = async () => {
    if (!aiQuestion.trim()) return;
    const res = await fetch(`/api/insights`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: aiQuestion }),
    });
    const data = await res.json();
    setAiAnswer(data.answer);
  };

  const totalExpenses = categoryData.reduce((sum, c) => sum + c.total, 0);

  const savingsData = [
    { name: "Savings", value: Math.max(savingsRate, 0) },
    { name: "Spent", value: Math.max(100 - savingsRate, 0) },
  ];

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="text-xs text-white/60 mb-1">{label}</p>
          {payload.map((p, i) => (
            <p key={i} className="text-sm" style={{ color: p.color }}>
              {p.name}: ${p.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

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
              Analytics
            </h1>
            <p className="text-white/40 text-sm mt-1">
              Deep insights into your financial patterns
            </p>
          </div>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white/25 transition"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Pie Chart */}
          <div className="glass-card p-6">
            <h3
              className="text-lg text-white mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Spending by Category
            </h3>
            {categoryData.length > 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-56 h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="total"
                        nameKey="category"
                        stroke="none"
                      >
                        {categoryData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        content={<CustomTooltip />}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-2">
                  {categoryData.map((cat, i) => (
                    <div key={cat.category} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: COLORS[i % COLORS.length],
                        }}
                      />
                      <span className="text-sm text-white/60 w-24">
                        {cat.category}
                      </span>
                      <span className="text-sm text-white/90 font-medium">
                        ${cat.total.toFixed(2)}
                      </span>
                      <span className="text-xs text-white/30">
                        ({((cat.total / totalExpenses) * 100).toFixed(0)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-white/30 text-center py-8">No expense data for this month</p>
            )}
          </div>

          {/* Savings Rate */}
          <div className="glass-card p-6">
            <h3
              className="text-lg text-white mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Savings Rate
            </h3>
            <div className="flex items-center justify-center py-4">
              <div className="relative w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={savingsData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                      stroke="none"
                    >
                      <Cell fill={savingsRate >= 20 ? "#34d399" : savingsRate > 0 ? "#fbbf24" : "#f43f5e"} />
                      <Cell fill="rgba(255,255,255,0.05)" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-3xl font-semibold ${savingsRate >= 20 ? "text-emerald-400" : savingsRate > 0 ? "text-amber-400" : "text-rose-400"}`}>
                    {savingsRate.toFixed(1)}%
                  </span>
                  <span className="text-xs text-white/40">savings rate</span>
                </div>
              </div>
            </div>
            <p className="text-center text-sm text-white/40 mt-2">
              {savingsRate >= 20
                ? "Excellent! You're saving well above the recommended 20%."
                : savingsRate > 0
                ? "Try to reach 20% savings rate for better financial health."
                : "You're spending more than you earn. Time to cut back."}
            </p>
          </div>
        </div>

        {/* Monthly Trends Bar Chart */}
        <div className="glass-card p-6 mb-6">
          <h3
            className="text-lg text-white mb-4"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Monthly Spending Trends
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}
                />
                <Bar dataKey="income" name="Income" fill="#34d399" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights & Recent Transactions Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* AI Insights */}
          <div className="glass-card p-6">
            <h3
              className="text-lg text-white mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              AI Spending Insights
            </h3>
            <div className="space-y-3 mb-6">
              {insights.map((insight, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 flex-shrink-0" />
                  <p className="text-sm text-white/70 leading-relaxed">{insight}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="text-xs text-white/40 mb-3">Ask AI about your spending</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAiQuestion()}
                  placeholder="Where did I spend the most?"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/25 transition"
                />
                <button
                  onClick={handleAiQuestion}
                  className="liquid-glass-btn rounded-xl px-4 py-2.5 text-sm"
                >
                  Ask
                </button>
              </div>
              {aiAnswer && (
                <div className="mt-3 p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                  <p className="text-sm text-white/80">{aiAnswer}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                {[
                  "Where did I spend the most money this month?",
                  "What category is increasing fastest?",
                  "Suggest a budget for next month.",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      setAiQuestion(q);
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-white/40 border border-white/10 hover:bg-white/10 hover:text-white/60 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="glass-card p-6">
            <h3
              className="text-lg text-white mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Recent Transactions
            </h3>
            <div className="space-y-3">
              {recent.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${
                        t.type === "income"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-rose-500/15 text-rose-400"
                      }`}
                    >
                      {t.type === "income" ? "↓" : "↑"}
                    </div>
                    <div>
                      <p className="text-sm text-white/90">{t.description}</p>
                      <p className="text-xs text-white/30">
                        {t.date} · {t.category}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      t.type === "income"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    {t.type === "income" ? "+" : "-"}$
                    {t.amount.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
