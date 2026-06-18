"use client";

import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import SummaryCards from "./SummaryCards";
import TransactionList from "./TransactionList";
import AddTransactionModal from "./AddTransactionModal";
import SearchFilter from "./SearchFilter";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";

interface Transaction {
  id: number;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
}

interface Summary {
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
}

interface CategoryBreakdown {
  category: string;
  total: number;
}

interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
}

export default function DashboardClient() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>({
    income: 0,
    expenses: 0,
    savings: 0,
    savingsRate: 0,
  });
  const [categoryData, setCategoryData] = useState<CategoryBreakdown[]>([]);
  const [trends, setTrends] = useState<MonthlyTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const fetchTransactions = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (month) params.set("month", month);
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (search) params.set("search", search);

    const res = await fetch(`/api/transactions?${params.toString()}`);
    const data = await res.json();
    setTransactions(data);
    setLoading(false);
  };

  const fetchSummary = async () => {
    const res = await fetch(`/api/transactions/summary?month=${month}`);
    const data = await res.json();
    setSummary(data);
  };

  const fetchCategoryData = async () => {
    const res = await fetch(`/api/transactions/categories?month=${month}`);
    const data = await res.json();
    setCategoryData(data);
  };

  const fetchTrends = async () => {
    const res = await fetch(`/api/transactions/trends`);
    const data = await res.json();
    setTrends(data);
  };

  useEffect(() => {
    fetchTransactions();
    fetchSummary();
    fetchCategoryData();
    fetchTrends();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, typeFilter, categoryFilter, search]);

  const handleAdd = async (data: {
    type: "income" | "expense";
    amount: number;
    category: string;
    description: string;
    date: string;
  }) => {
    await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    fetchTransactions();
    fetchSummary();
    fetchCategoryData();
    fetchTrends();
  };

  const handleEdit = async (
    id: number,
    data: Omit<Transaction, "id" | "created_at">
  ) => {
    await fetch(`/api/transactions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    fetchTransactions();
    fetchSummary();
    fetchCategoryData();
    fetchTrends();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    fetchTransactions();
    fetchSummary();
    fetchCategoryData();
    fetchTrends();
  };

  const maxCategoryTotal = Math.max(...categoryData.map((c) => c.total), 1);
  const categoryColors: Record<string, string> = {
    Food: "bg-emerald-400",
    Transport: "bg-blue-400",
    Shopping: "bg-violet-400",
    Bills: "bg-amber-400",
    Entertainment: "bg-pink-400",
    Health: "bg-cyan-400",
    Other: "bg-gray-400",
  };

  const maxTrend = Math.max(
    ...trends.map((t) => Math.max(t.income, t.expenses)),
    1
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
              Dashboard
            </h1>
            <p className="text-white/40 text-sm mt-1">
              Your financial overview for{" "}
              {new Date(month + "-01").toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="liquid-glass-btn rounded-full px-6 py-2.5 text-sm flex items-center gap-2"
          >
            <Plus size={16} />
            Add Transaction
          </button>
        </div>

        {/* Summary Cards */}
        <div className="mb-8">
          <SummaryCards {...summary} />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Category Breakdown */}
          <div className="glass-card p-6">
            <h3
              className="text-lg text-white mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Spending by Category
            </h3>
            <div className="space-y-3">
              {categoryData.map((cat) => (
                <div key={cat.category}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-white/70">{cat.category}</span>
                    <span className="text-white/90 font-medium">
                      ${cat.total.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        categoryColors[cat.category] || "bg-gray-400"
                      } transition-all duration-700`}
                      style={{
                        width: `${(cat.total / maxCategoryTotal) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Trends */}
          <div className="glass-card p-6">
            <h3
              className="text-lg text-white mb-4"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              Monthly Trends
            </h3>
            <div className="flex items-end gap-3 h-48">
              {trends.map((t, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="flex gap-1 items-end w-full h-40">
                    <div className="flex-1 flex flex-col justify-end h-full">
                      <div
                        className="bg-emerald-500/60 rounded-t-sm transition-all duration-700"
                        style={{
                          height: `${(t.income / maxTrend) * 100}%`,
                          minHeight: "4px",
                        }}
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-end h-full">
                      <div
                        className="bg-rose-500/60 rounded-t-sm transition-all duration-700"
                        style={{
                          height: `${(t.expenses / maxTrend) * 100}%`,
                          minHeight: "4px",
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-white/40">{t.month}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-3 justify-center">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500/60" />
                <span className="text-xs text-white/40">Income</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-rose-500/60" />
                <span className="text-xs text-white/40">Expenses</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mb-4">
          <SearchFilter
            search={search}
            onSearchChange={setSearch}
            type={typeFilter}
            onTypeChange={setTypeFilter}
            category={categoryFilter}
            onCategoryChange={setCategoryFilter}
            month={month}
            onMonthChange={setMonth}
          />
        </div>

        {/* Transaction List */}
        {loading ? (
          <div className="glass-card p-12 text-center">
            <p className="text-white/40">Loading transactions...</p>
          </div>
        ) : (
          <TransactionList
            transactions={transactions}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </main>

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}
