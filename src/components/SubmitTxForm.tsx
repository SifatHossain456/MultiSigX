"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { isAddress, parseEther } from "viem";
import { useSubmitTransaction } from "@/hooks/useMultiSig";
import { useIsOwner } from "@/hooks/useMultiSig";
import { shortAddr } from "@/lib/utils";

export function SubmitTxForm() {
  const { address } = useAccount();
  const { isOwner } = useIsOwner(address);
  const { submitTransaction, isPending, isConfirming, isSuccess, error: writeError } = useSubmitTransaction();

  const [to, setTo] = useState("");
  const [ethValue, setEthValue] = useState("0");
  const [description, setDescription] = useState("");
  const [calldata, setCalldata] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const toValid = to.length === 0 || isAddress(to);
  const valueValid = ethValue === "" || (!isNaN(parseFloat(ethValue)) && parseFloat(ethValue) >= 0);
  const calldataValid = calldata === "" || calldata === "0x" || /^0x[0-9a-fA-F]*$/.test(calldata);
  const formValid = isAddress(to) && description.trim().length > 0 && valueValid && calldataValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!formValid) return;

    try {
      const valueWei = ethValue && parseFloat(ethValue) > 0
        ? parseEther(ethValue as `${number}`)
        : 0n;
      const data = (calldata && calldata !== "0x" ? calldata : "0x") as `0x${string}`;

      await submitTransaction(to as `0x${string}`, valueWei, data, description.trim());
      setSubmitted(true);
      setTo("");
      setEthValue("0");
      setDescription("");
      setCalldata("");
      setTimeout(() => setSubmitted(false), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to submit";
      setError(msg.includes("User rejected") ? "Transaction rejected by user." : msg.slice(0, 200));
    }
  };

  const displayValue = parseFloat(ethValue || "0") || 0;
  const displayTo = to && isAddress(to) ? shortAddr(to) : to ? to : "...";

  return (
    <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </div>
        <div>
          <h2 className="text-white font-semibold text-lg">Submit Transaction</h2>
          <p className="text-slate-500 text-xs">Propose a new transaction for owner approval</p>
        </div>
      </div>

      {!address ? (
        <div className="text-center py-8 text-slate-500">
          <svg className="mx-auto mb-3 opacity-40" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <p className="text-sm">Connect your wallet to submit transactions</p>
        </div>
      ) : !isOwner ? (
        <div className="text-center py-8 text-slate-500">
          <svg className="mx-auto mb-3 opacity-40" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          </svg>
          <p className="text-sm">Only owners can submit transactions</p>
          <p className="text-xs mt-1 font-mono text-slate-600">{shortAddr(address)}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* To Address */}
          <div>
            <label className="block text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              To Address <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="0x..."
              className={`w-full bg-slate-800/70 border rounded-lg px-4 py-3 text-white text-sm font-mono placeholder-slate-600 outline-none focus:ring-2 transition-all ${
                to && !toValid
                  ? "border-red-500/60 focus:ring-red-500/30"
                  : to && toValid
                  ? "border-emerald-500/40 focus:ring-emerald-500/20"
                  : "border-slate-700/50 focus:ring-blue-500/30 focus:border-blue-500/50"
              }`}
            />
            {to && !toValid && (
              <p className="text-red-400 text-xs mt-1.5">Invalid Ethereum address</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              Description <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Pay team member, Fund development wallet..."
              className="w-full bg-slate-800/70 border border-slate-700/50 rounded-lg px-4 py-3 text-white text-sm placeholder-slate-600 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all"
            />
          </div>

          {/* ETH Value + Calldata row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
                ETH Value
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={ethValue}
                  onChange={(e) => setEthValue(e.target.value)}
                  placeholder="0.0"
                  min="0"
                  step="any"
                  className="w-full bg-slate-800/70 border border-slate-700/50 rounded-lg px-4 py-3 pr-14 text-white text-sm placeholder-slate-600 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">
                  ETH
                </span>
              </div>
            </div>
            <div>
              <label className="block text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
                Calldata{" "}
                <span className="text-slate-600 normal-case tracking-normal font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={calldata}
                onChange={(e) => setCalldata(e.target.value)}
                placeholder="0x (empty for ETH transfer)"
                className={`w-full bg-slate-800/70 border rounded-lg px-4 py-3 text-white text-sm font-mono placeholder-slate-600 outline-none focus:ring-2 transition-all ${
                  calldata && !calldataValid
                    ? "border-red-500/60 focus:ring-red-500/30"
                    : "border-slate-700/50 focus:ring-blue-500/30 focus:border-blue-500/50"
                }`}
              />
              {calldata && !calldataValid && (
                <p className="text-red-400 text-xs mt-1.5">Must be valid hex (0x...)</p>
              )}
            </div>
          </div>

          {/* Preview */}
          {description && isAddress(to) && (
            <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl px-4 py-3">
              <p className="text-blue-400 text-xs font-medium uppercase tracking-wider mb-1.5">
                Preview
              </p>
              <p className="text-slate-300 text-sm">
                Send{" "}
                <span className="text-white font-semibold">{displayValue} ETH</span> to{" "}
                <span className="font-mono text-blue-300">{displayTo}</span>
                {description && (
                  <>
                    {" "}
                    — <span className="text-slate-200 italic">&ldquo;{description}&rdquo;</span>
                  </>
                )}
              </p>
            </div>
          )}

          {/* Error */}
          {(error || writeError) && (
            <div className="bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3">
              <p className="text-red-400 text-xs">
                {error || writeError?.message?.slice(0, 200)}
              </p>
            </div>
          )}

          {/* Success */}
          {submitted && isSuccess && (
            <div className="bg-emerald-400/10 border border-emerald-400/20 rounded-xl px-4 py-3 flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <p className="text-emerald-400 text-sm font-medium">
                Transaction submitted successfully!
              </p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={!formValid || isPending || isConfirming}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 border border-blue-500/50"
          >
            {isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Confirm in Wallet...
              </>
            ) : isConfirming ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Submit Transaction Proposal
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
