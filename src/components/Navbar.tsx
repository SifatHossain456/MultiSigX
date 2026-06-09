"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import Link from "next/link";

function ShieldLogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="8" fill="url(#logoGrad)" />
      {/* Shield outline */}
      <path
        d="M18 7L9 11v7c0 5 4 9.5 9 11 5-1.5 9-6 9-11v-7l-9-4z"
        stroke="white"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="none"
        opacity="0.9"
      />
      {/* Checkmark inside shield */}
      <path
        d="M13.5 18.5l3 3 6-6"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/60 bg-[#04050f]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <ShieldLogo />
            <div className="flex flex-col leading-tight">
              <span className="text-white font-bold text-lg tracking-tight">
                MultiSig
                <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  X
                </span>
              </span>
              <span className="text-slate-500 text-[10px] font-medium tracking-wider uppercase">
                M-of-N Multi-Signature Wallet
              </span>
            </div>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className="px-4 py-2 rounded-lg text-sm font-medium text-blue-400 bg-blue-400/10 border border-blue-400/20 transition-colors"
            >
              Transactions
            </Link>
            <Link
              href="/owners"
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              Owners
            </Link>
            <Link
              href="/docs"
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              Docs
            </Link>
          </div>

          {/* Connect */}
          <div className="flex items-center">
            <ConnectButton
              chainStatus="icon"
              accountStatus="avatar"
              showBalance={{ smallScreen: false, largeScreen: true }}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}
