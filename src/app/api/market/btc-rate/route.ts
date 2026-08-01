import { NextResponse } from "next/server";

export async function GET() {
  try {
    const response = await fetch("https://api.coinbase.com/v2/exchange-rates?currency=BTC", {
      next: { revalidate: 60 },
    });
    if (!response.ok) throw new Error("Rate provider unavailable");
    const payload = await response.json();
    const source = payload?.data?.rates || {};
    const rates = {
      USD: Number(source.USD),
      GBP: Number(source.GBP),
      EUR: Number(source.EUR),
    };
    if (Object.values(rates).some((rate) => !Number.isFinite(rate))) throw new Error("Invalid rates");
    return NextResponse.json({ rates }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch {
    return NextResponse.json({ error: "Live conversion is temporarily unavailable" }, { status: 503 });
  }
}
