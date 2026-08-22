"use client";

import { useEffect } from "react";

const API_PATH_MARKERS = [
  "/app/user/api-management",
  "/my/settings/api-management",
  "/account/my-api",
  "/u/security/api",
];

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

      if (!API_PATH_MARKERS.some((marker) => url.pathname.includes(marker))) return;

      event.preventDefault();
      window.location.assign(url.toString());
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
