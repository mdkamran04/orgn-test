"use client";

import { Transaction } from "@/lib/db";

interface SummaryCardsProps {
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
}

export default function SummaryCards({
  income,
  expenses,
  savings,
  savingsRate,
}: SummaryCardsProps) {
  const cards = [
    {
      label: "Total Income",
      value: `$${income.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      color: "from-emerald-500/20 to-emerald-500/5",
      accent: "text-emerald-400",
      icon: "↓",
    },
    {
      label: "Total Expenses",
      value: `$${expenses.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      color: "from-rose-500/20 to-rose-500/5",
      accent: "text-rose-400",
      icon: "↑",
    },
    {
      label: "Net Savings",
      value: `$${savings.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      color: "from-blue-500/20 to-blue-500/5",
      accent: savings >= 0 ? "text-blue-400" : "text-rose-400",
      icon: savings >= 0 ? "◆" : "▼",
    },
    {
      label: "Savings Rate",
      value: `${savingsRate.toFixed(1)}%`,
      color: "from-violet-500/20 to-violet-500/5",
      accent: savingsRate >= 20 ? "text-violet-400" : "text-amber-400",
      icon: "◎",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="glass-card p-6 relative overflow-hidden"
        >
          <div
            className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${card.color} rounded-bl-full opacity-60`}
          />
          <p className="text-sm text-white/50 mb-1">{card.label}</p>
          <p className={`text-2xl font-semibold ${card.accent}`}>
            <span className="text-white/30 mr-1 text-lg">{card.icon}</span>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
