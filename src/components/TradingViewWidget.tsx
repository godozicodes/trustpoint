"use client";

import { useEffect, useMemo, useRef } from "react";

type TradingViewWidgetProps = {
  title: string;
  script: "advanced-chart" | "market-overview" | "ticker-tape";
  config: Record<string, unknown>;
  className?: string;
};

const SCRIPT_URLS = {
  "advanced-chart": "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js",
  "market-overview": "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js",
  "ticker-tape": "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js",
};

export function TradingViewWidget({ title, script, config, className = "" }: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const configJson = useMemo(() => JSON.stringify(config), [config]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.replaceChildren();

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget h-full w-full";
    container.appendChild(widget);

    const embed = document.createElement("script");
    embed.src = SCRIPT_URLS[script];
    embed.type = "text/javascript";
    embed.async = true;
    embed.textContent = configJson;
    container.appendChild(embed);

    return () => container.replaceChildren();
  }, [configJson, script]);

  return (
    <div className={`relative h-full w-full ${className}`}>
      <div
        ref={containerRef}
        className="tradingview-widget-container h-full w-full"
        aria-label={title}
      />
      <a
        href="https://www.tradingview.com/"
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-1 right-2 z-10 rounded bg-card/80 px-1.5 py-0.5 text-[10px] text-muted backdrop-blur hover:text-accent"
      >
        Market data by TradingView
      </a>
    </div>
  );
}
