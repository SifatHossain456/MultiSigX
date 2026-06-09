"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import {
  useTransaction,
  useApprovalStatus,
  useApproveTransaction,
  useRevokeApproval,
  useExecuteTransaction,
  useCancelTransaction,
} from "@/hooks/useMultiSig";
import {
  shortAddr,
  fmtEth,
  fmtTimeAgo,
  txStatusLabel,
  txStatusColor,
} from "@/lib/utils";

interface TransactionCardProps {
  txId: bigint;
}

function ApprovalCircle({
  addr,
  isApproved,
  index,
  isThreshold,
}: {
  addr: string;
  isApproved: boolean;
  index: number;
  isThreshold: boolean;
}) {
  const colors = [
    { filled: "bg-blue-500 border-blue-400", glow: "shadow-[0_0_10px_rgba(59,130,246,0.6)]" },
    { filled: "bg-indigo-500 border-indigo-400", glow: "shadow-[0_0_10px_rgba(99,102,241,0.6)]" },
    { filled: "bg-violet-500 border-violet-400", glow: "shadow-[0_0_10px_rgba(139,92,246,0.6)]" },
    { filled: "bg-cyan-500 border-cyan-400", glow: "shadow-[0_0_10px_rgba(6,182,212,0.6)]" },
    { filled: "bg-teal-500 border-teal-400", glow: "shadow-[0_0_10px_rgba(20,184,166,0.6)]" },
  ];
  const colorSet = colors[index % colors.length];

  return (
    <div className="flex flex-col items-center gap-1.5 group">
      <div
        className={`relative w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
          isApproved
            ? `${colorSet.filled} ${colorSet.glow}`
            : "bg-slate-800/80 border-slate-600 hover:border-slate-500"
        }`}
        title={`${addr}${isApproved ? " (approved)" : " (pending)"}`}
      >
        {isApproved ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
        {/* Threshold marker */}
        {isThreshold && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full border border-slate-900" title="Threshold" />
        )}
      </div>
      <span className="text-[9px] font-mono text-slate-500 group-hover:text-slate-400 transition-colors max-w-[56px] truncate">
        {shortAddr(addr)}
      </span>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  variant,
  isPending,
  isConfirming,
  disabled,
}: {
  label: string;
  onClick: () => void;
  variant: "blue" | "slate" | "green" | "red";
  isPending: boolean;
  isConfirming: boolean;
  disabled?: boolean;
}) {
  const styles = {
    blue: "bg-blue-600 hover:bg-blue-500 text-white border-blue-500/50",
    slate: "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600",
    green: "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.3)]",
    red: "bg-transparent hover:bg-red-500/10 text-red-400 border-red-500/40 hover:border-red-500/70",
  };

  const loading = isPending || isConfirming;

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all flex items-center gap-2 ${styles[variant]} ${
        disabled || loading ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {loading && (
        <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {isPending ? "Confirm in wallet..." : isConfirming ? "Confirming..." : label}
    </button>
  );
}

export function TransactionCard({ txId }: TransactionCardProps) {
  const { address } = useAccount();
  const tx = useTransaction(txId);
  const approval = useApprovalStatus(txId);

  const { approveTransaction, isPending: approvePending, isConfirming: approveConfirming } = useApproveTransaction();
  const { revokeApproval, isPending: revokePending, isConfirming: revokeConfirming } = useRevokeApproval();
  const { executeTransaction, isPending: executePending, isConfirming: executeConfirming } = useExecuteTransaction();
  const { cancelTransaction, isPending: cancelPending, isConfirming: cancelConfirming } = useCancelTransaction();

  const [error, setError] = useState<string | null>(null);

  const connectedOwnerIndex = address
    ? approval.owners.findIndex((o) => o.toLowerCase() === address.toLowerCase())
    : -1;
  const isOwner = connectedOwnerIndex !== -1;
  const hasApproved = connectedOwnerIndex !== -1 && approval.approved[connectedOwnerIndex];
  const isSubmitter = tx.submittedBy.toLowerCase() === (address?.toLowerCase() ?? "");
  const approvalsCount = Number(approval.approvalCount);
  const thresholdNum = Number(approval.threshold);
  const canExecute = approvalsCount >= thresholdNum && thresholdNum > 0;

  const handleAction = async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Transaction failed";
      setError(msg.includes("User rejected") ? "Transaction rejected." : msg.slice(0, 120));
    }
  };

  if (tx.isLoading) {
    return (
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-5 animate-pulse">
        <div className="h-4 bg-slate-700/50 rounded w-1/3 mb-3" />
        <div className="h-6 bg-slate-700/50 rounded w-2/3 mb-4" />
        <div className="h-10 bg-slate-700/50 rounded" />
      </div>
    );
  }

  const statusLabel = txStatusLabel(tx.executed, tx.cancelled);
  const statusColor = txStatusColor(tx.executed, tx.cancelled);

  return (
    <div className={`bg-slate-900/60 border rounded-xl p-5 backdrop-blur-sm transition-all hover:border-slate-600/70 ${
      tx.executed
        ? "border-emerald-800/30"
        : tx.cancelled
        ? "border-slate-700/30 opacity-70"
        : "border-slate-700/50"
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <span className="text-blue-400 text-xs font-bold">#{txId.toString()}</span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColor}`}
          >
            {statusLabel === "Pending" ? "● " : statusLabel === "Executed" ? "✓ " : "○ "}
            {statusLabel}
          </span>
        </div>
        <span className="text-slate-500 text-xs">
          {fmtTimeAgo(Number(tx.submittedAt))}
        </span>
      </div>

      {/* Description */}
      <p className="text-white font-semibold text-base mb-3 leading-snug">
        {tx.description || "(No description)"}
      </p>

      {/* Tx details */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/60 rounded-lg border border-slate-700/30">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
            <path d="M20 12V22H4V12" /><path d="M22 7H2v5h20V7z" /><path d="M12 22V7" />
            <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
            <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
          </svg>
          <span className="text-slate-300 text-xs font-mono">{shortAddr(tx.to)}</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/60 rounded-lg border border-slate-700/30">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" />
          </svg>
          <span className="text-slate-300 text-xs font-semibold">{fmtEth(tx.value)}</span>
        </div>
        {tx.txData && tx.txData !== "0x" && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/60 rounded-lg border border-slate-700/30">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
              <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
            </svg>
            <span className="text-slate-400 text-xs font-mono truncate max-w-[120px]">
              {tx.txData.slice(0, 18)}...
            </span>
          </div>
        )}
      </div>

      {/* Submitter */}
      <p className="text-slate-500 text-xs mb-5">
        Submitted by{" "}
        <span className="font-mono text-slate-400">{shortAddr(tx.submittedBy)}</span>
        {isSubmitter && " (you)"}
        {"  ·  "}
        {fmtTimeAgo(Number(tx.submittedAt))}
      </p>

      {/* ── Approval Progress ──────────────────────────────────────────────── */}
      {!tx.cancelled && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Approvals
            </span>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${canExecute ? "text-emerald-400" : "text-white"}`}>
                {approvalsCount}
              </span>
              <span className="text-slate-500 text-sm">/</span>
              <span className="text-slate-400 text-sm">{thresholdNum}</span>
              {canExecute && (
                <span className="ml-1 px-2 py-0.5 bg-emerald-400/10 text-emerald-400 text-xs rounded-full border border-emerald-400/30 font-medium">
                  Ready
                </span>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                canExecute
                  ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                  : "bg-gradient-to-r from-blue-600 to-blue-400"
              }`}
              style={{
                width: thresholdNum > 0
                  ? `${Math.min(100, (approvalsCount / thresholdNum) * 100)}%`
                  : "0%",
              }}
            />
          </div>

          {/* Owner circles */}
          <div className="flex flex-wrap gap-3">
            {approval.owners.map((ownerAddr, i) => (
              <ApprovalCircle
                key={ownerAddr}
                addr={ownerAddr}
                isApproved={approval.approved[i] ?? false}
                index={i}
                isThreshold={i === thresholdNum - 1}
              />
            ))}
            {approval.owners.length === 0 && (
              <div className="flex gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-9 h-9 rounded-full bg-slate-700/50 animate-pulse" />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Action Buttons ────────────────────────────────────────────────── */}
      {!tx.executed && !tx.cancelled && address && (
        <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-800/60">
          {isOwner && !hasApproved && (
            <ActionButton
              label="Approve"
              variant="blue"
              isPending={approvePending}
              isConfirming={approveConfirming}
              onClick={() => handleAction(() => approveTransaction(txId))}
            />
          )}
          {isOwner && hasApproved && !canExecute && (
            <ActionButton
              label="Revoke"
              variant="slate"
              isPending={revokePending}
              isConfirming={revokeConfirming}
              onClick={() => handleAction(() => revokeApproval(txId))}
            />
          )}
          {isOwner && canExecute && (
            <ActionButton
              label="Execute"
              variant="green"
              isPending={executePending}
              isConfirming={executeConfirming}
              onClick={() => handleAction(() => executeTransaction(txId))}
            />
          )}
          {isOwner && hasApproved && canExecute && !executePending && !executeConfirming && (
            <ActionButton
              label="Revoke"
              variant="slate"
              isPending={revokePending}
              isConfirming={revokeConfirming}
              onClick={() => handleAction(() => revokeApproval(txId))}
            />
          )}
          {isSubmitter && (
            <ActionButton
              label="Cancel"
              variant="red"
              isPending={cancelPending}
              isConfirming={cancelConfirming}
              onClick={() => handleAction(() => cancelTransaction(txId))}
            />
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mt-3 text-red-400 text-xs bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Not connected */}
      {!tx.executed && !tx.cancelled && !address && (
        <p className="text-slate-500 text-xs mt-4 pt-4 border-t border-slate-800/60">
          Connect your wallet to interact with this transaction.
        </p>
      )}
    </div>
  );
}
