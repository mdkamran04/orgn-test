"use client";

import { Search, Filter } from "lucide-react";

interface SearchFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  type: string;
  onTypeChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  month: string;
  onMonthChange: (value: string) => void;
}

const CATEGORIES = [
  "all",
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Other",
  "Income",
];

export default function SearchFilter({
  search,
  onSearchChange,
  type,
  onTypeChange,
  category,
  onCategoryChange,
  month,
  onMonthChange,
}: SearchFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search */}
      <div className="relative flex-1">
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search transactions..."
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/25 transition"
        />
      </div>

      {/* Type Filter */}
      <div className="relative">
        <Filter
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
        />
        <select
          value={type}
          onChange={(e) => onTypeChange(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-8 py-2.5 text-sm text-white appearance-none cursor-pointer focus:outline-none focus:border-white/25 transition"
        >
          <option value="all" className="bg-black">All Types</option>
          <option value="income" className="bg-black">Income</option>
          <option value="expense" className="bg-black">Expense</option>
        </select>
      </div>

      {/* Category Filter */}
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white appearance-none cursor-pointer focus:outline-none focus:border-white/25 transition"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c} className="bg-black">
            {c === "all" ? "All Categories" : c}
          </option>
        ))}
      </select>

      {/* Month Filter */}
      <input
        type="month"
        value={month}
        onChange={(e) => onMonthChange(e.target.value)}
        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white/25 transition"
      />
    </div>
  );
}
