export function shortAddr(addr: string): string {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function fmtEth(wei: bigint, dp = 6): string {
  if (wei === 0n) return "0 ETH";
  const eth = Number(wei) / 1e18;
  return `${eth.toFixed(dp).replace(/\.?0+$/, "")} ETH`;
}

export function fmtDate(ts: number): string {
  const date = new Date(ts * 1000);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function fmtTimeAgo(ts: number): string {
  const now = Math.floor(Date.now() / 1000);
  const diff = now - ts;

  if (diff < 60) return "just now";
  if (diff < 3600) {
    const m = Math.floor(diff / 60);
    return `${m} minute${m !== 1 ? "s" : ""} ago`;
  }
  if (diff < 86400) {
    const h = Math.floor(diff / 3600);
    return `${h} hour${h !== 1 ? "s" : ""} ago`;
  }
  const d = Math.floor(diff / 86400);
  return `${d} day${d !== 1 ? "s" : ""} ago`;
}

export function txStatusLabel(executed: boolean, cancelled: boolean): string {
  if (executed) return "Executed";
  if (cancelled) return "Cancelled";
  return "Pending";
}

export function txStatusColor(executed: boolean, cancelled: boolean): string {
  if (executed) return "text-emerald-400 bg-emerald-400/10 border-emerald-400/30";
  if (cancelled) return "text-slate-400 bg-slate-400/10 border-slate-400/30";
  return "text-blue-400 bg-blue-400/10 border-blue-400/30";
}

export function encodeEthTransfer(): string {
  return "0x";
}
