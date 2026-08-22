"use client";

import { useEffect } from "react";

function providerFor(url: URL) {
  const host = url.hostname.toLowerCase();
  if (host.includes("bybit.com")) return "bybit";
  if (host.includes("binance.com")) return "binance";
  if (host.includes("okx.com")) return "okx";
  if (host.includes("kraken.com")) return "kraken";
  return "";
}

export function ExchangeApiLinkFix() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      const provider = providerFor(url);
      if (!provider) return;

      const isApiManagement =
        url.pathname.includes("api-management") ||
        url.pathname.includes("my-api") ||
        url.pathname.includes("settings/api") ||
        url.pathname.includes("security/api");

      if (!isApiManagement) return;

      event.preventDefault();
      event.stopPropagation();
      window.location.assign(`/exchanges/api-setup#${provider}`);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
