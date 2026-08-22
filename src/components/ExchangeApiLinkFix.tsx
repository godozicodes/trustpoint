"use client";

import { useEffect } from "react";

const DIRECT_API_LINKS = {
  bybit: { name: "Bybit", url: "https://www.bybit.com/app/user/api-management" },
  binance: { name: "Binance", url: "https://www.binance.com/en/my/settings/api-management" },
  okx: { name: "OKX", url: "https://www.okx.com/account/my-api" },
  kraken: { name: "Kraken", url: "https://pro.kraken.com/app/settings/api" },
} as const;

function providerFor(url: URL) {
  const host = url.hostname.toLowerCase();
  if (host.includes("bybit.com")) return "bybit";
  if (host.includes("binance.com")) return "binance";
  if (host.includes("okx.com")) return "okx";
  if (host.includes("kraken.com")) return "kraken";
  return "";
}

function isApiManagement(url: URL) {
  return (
    url.pathname.includes("api-management") ||
    url.pathname.includes("my-api") ||
    url.pathname.includes("settings/api") ||
    url.pathname.includes("security/api")
  );
}

export function ExchangeApiLinkFix() {
  useEffect(() => {
    const rewriteLinks = () => {
      document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((anchor) => {
        if (anchor.dataset.directApiLink === "true") return;

        let url: URL;
        try {
          url = new URL(anchor.href, window.location.href);
        } catch {
          return;
        }

        const provider = providerFor(url);
        if (!provider || !isApiManagement(url)) return;

        const name = provider.charAt(0).toUpperCase() + provider.slice(1);
        anchor.href = `/exchanges/api-setup#${provider}`;
        anchor.removeAttribute("target");
        anchor.removeAttribute("rel");
        anchor.textContent = `Show ${name} API setup steps →`;
      });
    };

    const addDirectCreateLinks = () => {
      if (window.location.pathname !== "/exchanges/api-setup") return;

      Object.entries(DIRECT_API_LINKS).forEach(([provider, info]) => {
        const card = document.getElementById(provider);
        if (!card || card.querySelector(`[data-api-create-box="${provider}"]`)) return;

        const box = document.createElement("div");
        box.dataset.apiCreateBox = provider;
        box.className = "mt-4 rounded-xl border border-blue-400/15 bg-blue-400/[.045] p-4";

        const title = document.createElement("p");
        title.className = "text-[11px] font-semibold uppercase tracking-[.14em] text-blue-300";
        title.textContent = "Official create API page";

        const link = document.createElement("a");
        link.href = info.url;
        link.dataset.directApiLink = "true";
        link.className = "mt-3 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500";
        link.textContent = `Open ${info.name} API Management / Create Key ↗`;

        const raw = document.createElement("p");
        raw.className = "mt-3 break-all font-mono text-[11px] leading-5 text-slate-500";
        raw.textContent = info.url;

        box.append(title, link, raw);
        card.appendChild(box);
      });
    };

    const refresh = () => {
      rewriteLinks();
      addDirectCreateLinks();
    };

    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return null;
}
