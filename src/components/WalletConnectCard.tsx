"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] | Record<string, unknown> }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

type SolanaPublicKey = { toString: () => string };
type SolanaProvider = {
  connect: () => Promise<{ publicKey?: SolanaPublicKey }>;
  disconnect?: () => Promise<void>;
  publicKey?: SolanaPublicKey | null;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
    solana?: SolanaProvider;
    phantom?: { solana?: SolanaProvider };
  }
}

function shortAddress(value: string) {
  if (value.length < 16) return value;
  return `${value.slice(0, 7)}…${value.slice(-5)}`;
}

function chainName(chainId: string) {
  const known: Record<string, string> = {
    "0x1": "Ethereum",
    "0x38": "BNB Smart Chain",
    "0x89": "Polygon",
    "0xa4b1": "Arbitrum",
    "0x2105": "Base",
  };
  return known[chainId.toLowerCase()] || `EVM chain ${chainId}`;
}

export function WalletConnectCard() {
  const [evmAddress, setEvmAddress] = useState("");
  const [evmChain, setEvmChain] = useState("");
  const [solanaAddress, setSolanaAddress] = useState("");
  const [busy, setBusy] = useState<"evm" | "solana" | "">("");
  const [message, setMessage] = useState("");

  const hasAnyWallet = Boolean(evmAddress || solanaAddress);
  const solanaProvider = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    return window.phantom?.solana || window.solana;
  }, []);

  useEffect(() => {
    const provider = window.ethereum;
    if (!provider) return;

    const refreshAccounts = async () => {
      try {
        const accounts = (await provider.request({ method: "eth_accounts" })) as string[];
        setEvmAddress(accounts?.[0] || "");
        const id = (await provider.request({ method: "eth_chainId" })) as string;
        setEvmChain(id || "");
      } catch {
        // A wallet may refuse silent reads until the user connects.
      }
    };

    const accountsChanged = (...args: unknown[]) => {
      const accounts = (args[0] || []) as string[];
      setEvmAddress(accounts?.[0] || "");
    };
    const chainChanged = (...args: unknown[]) => setEvmChain(String(args[0] || ""));

    void refreshAccounts();
    provider.on?.("accountsChanged", accountsChanged);
    provider.on?.("chainChanged", chainChanged);
    return () => {
      provider.removeListener?.("accountsChanged", accountsChanged);
      provider.removeListener?.("chainChanged", chainChanged);
    };
  }, []);

  async function connectEvm() {
    const provider = window.ethereum;
    if (!provider) {
      setMessage("No EVM wallet detected. On phone, open TrustPoint inside MetaMask, Trust Wallet, Binance Wallet or another wallet browser, then tap Connect again.");
      return;
    }

    setBusy("evm");
    setMessage("");
    try {
      const accounts = (await provider.request({ method: "eth_requestAccounts" })) as string[];
      const address = accounts?.[0] || "";
      const id = (await provider.request({ method: "eth_chainId" })) as string;
      if (!address) throw new Error("Wallet did not return an address");
      setEvmAddress(address);
      setEvmChain(id || "");
      setMessage("EVM wallet connected. You can now open Deposit and fund your TrustPoint account from this wallet.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not connect wallet");
    } finally {
      setBusy("");
    }
  }

  async function connectSolana() {
    const provider = window.phantom?.solana || window.solana;
    if (!provider) {
      setMessage("No Solana wallet detected. Open TrustPoint inside Phantom or another Solana wallet browser, then tap Connect again.");
      return;
    }

    setBusy("solana");
    setMessage("");
    try {
      const result = await provider.connect();
      const address = result.publicKey?.toString() || provider.publicKey?.toString() || "";
      if (!address) throw new Error("Wallet did not return a Solana address");
      setSolanaAddress(address);
      setMessage("Solana wallet connected. You can now open Deposit and fund your TrustPoint account from this wallet.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not connect Solana wallet");
    } finally {
      setBusy("");
    }
  }

  async function disconnectSolana() {
    try {
      await solanaProvider?.disconnect?.();
    } finally {
      setSolanaAddress("");
    }
  }

  return (
    <section className="rounded-[1.8rem] border border-blue-400/20 bg-gradient-to-br from-blue-500/12 via-[#0a1220] to-[#08101b] p-5 shadow-[0_24px_80px_rgba(0,0,0,.22)] sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/7 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Recommended
          </div>
          <h2 className="mt-4 text-2xl font-semibold tracking-[-.025em] text-white">Connect a crypto wallet</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">No API key or secret. Your wallet asks you for permission, TrustPoint reads the connected public address, and you stay in control of every transfer.</p>
        </div>
        {hasAnyWallet && <Link href="/deposit" className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300">Deposit from wallet →</Link>}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-black/20 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">EVM wallet</p>
              <p className="mt-1 text-xs text-slate-500">MetaMask, Trust Wallet, Binance Wallet and compatible wallets</p>
            </div>
            <span className="rounded-lg border border-white/8 bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-400">ETH · BNB · Polygon · Base</span>
          </div>

          {evmAddress ? (
            <div className="mt-5 rounded-xl border border-emerald-400/12 bg-emerald-400/[.04] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-emerald-300">Connected</p>
              <p className="mt-2 font-mono text-sm text-white">{shortAddress(evmAddress)}</p>
              <p className="mt-1 text-xs text-slate-500">{evmChain ? chainName(evmChain) : "EVM network"}</p>
              <button type="button" onClick={() => { setEvmAddress(""); setEvmChain(""); setMessage("Wallet hidden from TrustPoint. To fully disconnect the site, use your wallet's Connected sites settings."); }} className="mt-3 text-xs font-semibold text-slate-400 hover:text-white">Hide / disconnect</button>
            </div>
          ) : (
            <button type="button" onClick={() => void connectEvm()} disabled={busy !== ""} className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">{busy === "evm" ? "Opening wallet…" : "Connect EVM wallet"}</button>
          )}
        </div>

        <div className="rounded-2xl border border-white/8 bg-black/20 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">Solana wallet</p>
              <p className="mt-1 text-xs text-slate-500">Phantom and compatible Solana wallets</p>
            </div>
            <span className="rounded-lg border border-white/8 bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-400">SOL · SPL</span>
          </div>

          {solanaAddress ? (
            <div className="mt-5 rounded-xl border border-emerald-400/12 bg-emerald-400/[.04] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-emerald-300">Connected</p>
              <p className="mt-2 font-mono text-sm text-white">{shortAddress(solanaAddress)}</p>
              <p className="mt-1 text-xs text-slate-500">Solana</p>
              <button type="button" onClick={() => void disconnectSolana()} className="mt-3 text-xs font-semibold text-slate-400 hover:text-white">Disconnect</button>
            </div>
          ) : (
            <button type="button" onClick={() => void connectSolana()} disabled={busy !== ""} className="mt-5 w-full rounded-xl border border-violet-400/20 bg-violet-500/12 px-4 py-3 text-sm font-semibold text-violet-100 hover:bg-violet-500/18 disabled:opacity-50">{busy === "solana" ? "Opening wallet…" : "Connect Solana wallet"}</button>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-amber-300/10 bg-amber-300/[.035] p-3 text-xs leading-5 text-slate-400">
        <strong className="text-amber-200">On mobile:</strong> for the smoothest connection, open TrustPoint from the browser inside your wallet app. TrustPoint never asks for a seed phrase or private key.
      </div>

      {message && <div className="mt-4 rounded-xl border border-blue-400/12 bg-blue-400/[.04] px-4 py-3 text-sm leading-6 text-blue-100">{message}</div>}
    </section>
  );
}
