"use client";

import { useState } from "react";
import { usePendingTxIds, useExecutedTxIds } from "@/hooks/useMultiSig";
import { TransactionCard } from "./TransactionCard";

export function TransactionList() {
  const [activeTab, setActiveTab] = useState<"pending" | "history">("pending");
  const { ids: pendingIds, isLoading: pendingLoading } = usePendingTxIds();
  const { ids: historyIds, isLoading: historyLoading } = useExecutedTxIds();

  const displayIds = activeTab === "pending" ? pendingIds : historyIds;
  const isLoading = activeTab === "pending" ? pendingLoading : historyLoading;

  // Reverse so newest first
  const sortedIds = [...displayIds].reverse();

  return (
    <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl overflow-hidden backdrop-blur-sm">
      {/* Tab header */}
      <div className="flex items-center border-b border-slate-800/60 px-6 pt-5 pb-0 gap-1">
        <button
          onClick={() => setActiveTab("pending")}
          className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === "pending"
              ? "text-blue-400 border-b-2 border-blue-400 -mb-px"
              : "text-slate-500 hover:text-slate-300"
          }`}
        >
          Pending
          {pendingIds.length > 0 && (
            <span className="px-1.5 py-0.5 bg-blue-500 text-white text-[10px] rounded-full font-semibold min-w-[18px] text-center leading-none pt-1">
              {pendingIds.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === "history"
              ? "text-blue-400 border-b-2 border-blue-400 -mb-px"
              : "text-slate-500 hover:text-slate-300"
          }`}
        >
          History
          {historyIds.length > 0 && (
            <span className="px-1.5 py-0.5 bg-slate-700 text-slate-400 text-[10px] rounded-full font-semibold min-w-[18px] text-center leading-none pt-1">
              {historyIds.length}
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-5 animate-pulse"
              >
                <div className="h-4 bg-slate-700/50 rounded w-1/4 mb-3" />
                <div className="h-6 bg-slate-700/50 rounded w-3/4 mb-4" />
                <div className="flex gap-2">
                  <div className="h-8 bg-slate-700/50 rounded w-28" />
                  <div className="h-8 bg-slate-700/50 rounded w-28" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedIds.length === 0 ? (
          <div className="text-center py-14">
            <div className="w-14 h-14 rounded-2xl bg-slate-800/60 border border-slate-700/40 flex items-center justify-center mx-auto mb-4">
              {activeTab === "pending" ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              )}
            </div>
            <p className="text-slate-400 font-medium mb-1">
              {activeTab === "pending"
                ? "No pending transactions"
                : "No history yet"}
            </p>
            <p className="text-slate-600 text-sm">
              {activeTab === "pending"
                ? "Submit a new transaction proposal above to get started."
                : "Executed and cancelled transactions will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedIds.map((id) => (
              <TransactionCard key={id.toString()} txId={id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
