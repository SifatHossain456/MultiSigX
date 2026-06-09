import { SafeOverview } from "@/components/SafeOverview";
import { SubmitTxForm } from "@/components/SubmitTxForm";
import { TransactionList } from "@/components/TransactionList";

function HowItWorksStep({
  number,
  title,
  lines,
  icon,
}: {
  number: string;
  title: string;
  lines: string[];
  icon: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 p-5 bg-slate-900/40 border border-slate-800/50 rounded-xl hover:border-slate-700/70 transition-colors group">
      <div className="flex items-start justify-between">
        <span className="text-blue-400/40 text-4xl font-black leading-none">{number}</span>
        <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/15 transition-colors">
          {icon}
        </div>
      </div>
      <div>
        <p className="text-white font-semibold text-base mb-1">{title}</p>
        {lines.map((l, i) => (
          <p key={i} className="text-slate-500 text-sm leading-relaxed">
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[#04050f]">
      {/* Hero section */}
      <section className="relative overflow-hidden pt-20 pb-16 px-4">
        {/* Glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/8 rounded-full blur-3xl" />
          <div className="absolute top-32 left-1/3 w-[300px] h-[200px] bg-indigo-600/6 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/8 text-blue-400 text-xs font-medium mb-8 animate-fadeIn">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Multi-Party Security · Base Sepolia
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl font-black text-white leading-tight mb-6 animate-slideUp">
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-blue-300 bg-clip-text text-transparent">
              N signatures.
            </span>
            <br />
            One execution.
          </h1>

          {/* Subtitle */}
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed mb-10 animate-fadeIn">
            Submit transactions, collect approvals from multiple owners,
            execute when threshold is reached. Funds can&apos;t move without consensus.
          </p>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-8 text-sm animate-fadeIn">
            {[
              { label: "M-of-N Signing", icon: "🔐" },
              { label: "On-chain Governance", icon: "⛓️" },
              { label: "Replay Protected", icon: "🛡️" },
              { label: "Calldata Execution", icon: "📡" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-1.5 text-slate-500">
                <span>{s.icon}</span>
                <span className="hidden sm:inline">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="max-w-4xl mx-auto px-4 pb-24 space-y-6">
        {/* Safe Overview */}
        <SafeOverview />

        {/* Submit form */}
        <SubmitTxForm />

        {/* Transaction list */}
        <TransactionList />

        {/* How it works */}
        <div className="pt-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-800" />
            <span className="text-slate-500 text-xs font-medium uppercase tracking-widest">
              How MultiSig Works
            </span>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-800" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <HowItWorksStep
              number="01"
              title="Submit"
              lines={["Any owner proposes a transaction with calldata and ETH value."]}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              }
            />
            <HowItWorksStep
              number="02"
              title="Approve"
              lines={["Each owner independently signs on-chain. Approvals can be revoked."]}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              }
            />
            <HowItWorksStep
              number="03"
              title="Threshold"
              lines={["When M-of-N approvals are collected, the transaction becomes executable."]}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              }
            />
            <HowItWorksStep
              number="04"
              title="Execute"
              lines={["Any owner triggers execution. Calldata runs atomically on-chain."]}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              }
            />
          </div>
        </div>
      </section>
    </div>
  );
}
