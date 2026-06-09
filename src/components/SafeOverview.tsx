"use client";

import { useState } from "react";
import { useSafeInfo } from "@/hooks/useMultiSig";
import { MULTISIG_ADDRESS } from "@/lib/contracts";
import { shortAddr, fmtEth } from "@/lib/utils";

function CopyIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function OwnerDot({ addr, index }: { addr: string; index: number }) {
  const colors = [
    "bg-blue-500",
    "bg-indigo-500",
    "bg-violet-500",
    "bg-cyan-500",
    "bg-teal-500",
  ];
  const color = colors[index % colors.length];
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:border-blue-500/30 transition-colors">
      <div className={`w-2.5 h-2.5 rounded-full ${color} flex-shrink-0`} />
      <span className="text-slate-300 text-xs font-mono">{shortAddr(addr)}</span>
    </div>
  );
}

function ThresholdVisual({
  threshold,
  total,
}: {
  threshold: number;
  total: number;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
            i < threshold
              ? "bg-blue-500 border-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
              : "bg-transparent border-slate-600"
          }`}
        >
          {i < threshold && (
            <svg width="8" height="8" viewBox="0 0 10 10" fill="white">
              <circle cx="5" cy="5" r="2.5" />
            </svg>
          )}
        </div>
      ))}
      <span className="ml-1 text-xs text-slate-400 font-medium">
        {threshold} of {total} required
      </span>
    </div>
  );
}

export function SafeOverview() {
  const { owners, threshold, txCount, balance, isLoading } = useSafeInfo();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(MULTISIG_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const thresholdNum = Number(threshold);
  const ownersNum = owners.length;

  return (
    <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <h2 className="text-white font-semibold text-lg">Safe Overview</h2>
        </div>
        {isLoading && (
          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Safe Address */}
        <div className="col-span-1 md:col-span-2 lg:col-span-1 bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2 font-medium">
            Safe Address
          </p>
          <div className="flex items-center gap-2">
            <span className="text-slate-200 font-mono text-sm">
              {shortAddr(MULTISIG_ADDRESS)}
            </span>
            <button
              onClick={handleCopy}
              className={`p-1 rounded transition-colors ${
                copied
                  ? "text-emerald-400"
                  : "text-slate-500 hover:text-slate-300"
              }`}
              title="Copy address"
            >
              <CopyIcon copied={copied} />
            </button>
          </div>
          <p className="text-slate-600 font-mono text-[10px] mt-1 truncate">
            {MULTISIG_ADDRESS}
          </p>
        </div>

        {/* ETH Balance */}
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2 font-medium">
            Balance
          </p>
          <p className="text-white font-bold text-2xl">
            {fmtEth(balance, 4)}
          </p>
          <p className="text-slate-500 text-xs mt-1">ETH on Base Sepolia</p>
        </div>

        {/* Threshold */}
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2 font-medium">
            Threshold
          </p>
          {ownersNum > 0 ? (
            <div className="mt-1">
              <p className="text-white font-bold text-xl mb-2">
                {thresholdNum}{" "}
                <span className="text-slate-400 font-normal text-base">
                  of {ownersNum}
                </span>
              </p>
              <ThresholdVisual
                threshold={thresholdNum}
                total={Math.min(ownersNum, 8)}
              />
            </div>
          ) : (
            <div className="h-8 w-24 bg-slate-700/50 rounded animate-pulse" />
          )}
        </div>

        {/* Pending count */}
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2 font-medium">
            Transactions
          </p>
          <div className="flex items-end gap-2">
            <p className="text-white font-bold text-2xl">
              {txCount.toString()}
            </p>
            <p className="text-slate-500 text-sm pb-0.5">total</p>
          </div>
        </div>
      </div>

      {/* Owners List */}
      <div>
        <p className="text-slate-400 text-xs uppercase tracking-wider mb-3 font-medium">
          Owners ({ownersNum})
        </p>
        {ownersNum > 0 ? (
          <div className="flex flex-wrap gap-2">
            {owners.map((addr, i) => (
              <OwnerDot key={addr} addr={addr} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-8 w-32 bg-slate-700/50 rounded-lg animate-pulse"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
