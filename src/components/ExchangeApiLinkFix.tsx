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

    rewriteLinks();
    const observer = new MutationObserver(rewriteLinks);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return null;
}
