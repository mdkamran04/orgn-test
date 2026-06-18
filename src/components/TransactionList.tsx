"use client";

import { useState } from "react";
import { Transaction } from "@/lib/db";
import { Pencil, Trash2, X, Check } from "lucide-react";

const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Other",
  "Income",
];

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (id: number, data: Omit<Transaction, "id" | "created_at">) => void;
  onDelete: (id: number) => void;
}

export default function TransactionList({
  transactions,
  onEdit,
  onDelete,
}: TransactionListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<{
    type: string;
    amount: number;
    category: string;
    description: string;
    date: string;
  } | null>(null);

  const startEdit = (t: Transaction) => {
    setEditingId(t.id);
    setEditData({
      type: t.type,
      amount: t.amount,
      category: t.category,
      description: t.description,
      date: t.date,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData(null);
  };

  const saveEdit = () => {
    if (editData && editingId) {
      onEdit(editingId, {
        type: editData.type as "income" | "expense",
        amount: editData.amount,
        category: editData.category,
        description: editData.description,
        date: editData.date,
      });
      cancelEdit();
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <p className="text-white/40 text-lg">No transactions found</p>
        <p className="text-white/20 text-sm mt-2">
          Add your first transaction to get started
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left text-xs text-white/40 uppercase tracking-wider px-6 py-4">
                Date
              </th>
              <th className="text-left text-xs text-white/40 uppercase tracking-wider px-6 py-4">
                Description
              </th>
              <th className="text-left text-xs text-white/40 uppercase tracking-wider px-6 py-4">
                Category
              </th>
              <th className="text-right text-xs text-white/40 uppercase tracking-wider px-6 py-4">
                Amount
              </th>
              <th className="text-right text-xs text-white/40 uppercase tracking-wider px-6 py-4">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr
                key={t.id}
                className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
              >
                {editingId === t.id && editData ? (
                  <>
                    <td className="px-6 py-4">
                      <input
                        type="date"
                        value={editData.date}
                        onChange={(e) =>
                          setEditData({ ...editData, date: e.target.value })
                        }
                        className="bg-white/10 border border-white/20 rounded px-2 py-1 text-sm text-white w-full"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={editData.description}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            description: e.target.value,
                          })
                        }
                        className="bg-white/10 border border-white/20 rounded px-2 py-1 text-sm text-white w-full"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={editData.category}
                        onChange={(e) =>
                          setEditData({ ...editData, category: e.target.value })
                        }
                        className="bg-white/10 border border-white/20 rounded px-2 py-1 text-sm text-white w-full"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c} className="bg-black">
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="number"
                        value={editData.amount}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            amount: parseFloat(e.target.value),
                          })
                        }
                        className="bg-white/10 border border-white/20 rounded px-2 py-1 text-sm text-white w-24 text-right"
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={saveEdit}
                          className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 transition"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-6 py-4 text-sm text-white/60">
                      {t.date}
                    </td>
                    <td className="px-6 py-4 text-sm text-white/90">
                      {t.description}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full ${
                          t.type === "income"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-white/10 text-white/60"
                        }`}
                      >
                        {t.category}
                      </span>
                    </td>
                    <td
                      className={`px-6 py-4 text-sm text-right font-medium ${
                        t.type === "income"
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {t.type === "income" ? "+" : "-"}$
                      {t.amount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => startEdit(t)}
                          className="p-1.5 rounded-lg bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/70 transition"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => onDelete(t.id)}
                          className="p-1.5 rounded-lg bg-white/5 text-white/40 hover:bg-rose-500/20 hover:text-rose-400 transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
