import { createHash, createHmac } from "crypto";
import { decryptCredential, encryptCredential, maskApiKey } from "./bybit";

export type ExchangeProvider = "bybit" | "binance" | "okx" | "kraken";

export type StoredExchangeConnection = {
  provider?: ExchangeProvider;
  apiKey: string;
  apiSecret: string;
  passphrase?: string;
  apiKeyHint: string;
  connectedAt: string;
  lastSyncedAt?: string;
  tradeEnabled?: boolean;
  withdrawalsEnabled?: boolean;
};

export function exchangeConnectionKey(provider: ExchangeProvider, userId: string) {
  return provider === "bybit"
    ? `bybit_connection:${userId}`
    : `exchange_connection:${provider}:${userId}`;
}

export { decryptCredential, encryptCredential, maskApiKey };

const BINANCE_BASE = "https://api.binance.com";
const OKX_BASE = "https://www.okx.com";
const KRAKEN_BASE = "https://api.kraken.com";

async function parseJson<T>(response: Response, provider: string): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new Error(`${provider} returned an unreadable response`);
  }
}

function signedBinanceQuery(
  params: Record<string, string | number | boolean | undefined>,
  apiSecret: string
) {
  const query = new URLSearchParams();
  Object.entries(params)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([key, value]) => query.set(key, String(value)));
  query.set("timestamp", Date.now().toString());
  query.set("recvWindow", "5000");
  const signature = createHmac("sha256", apiSecret).update(query.toString()).digest("hex");
  query.set("signature", signature);
  return query;
}

export async function binanceGet<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  apiKey: string,
  apiSecret: string
): Promise<T> {
  const query = signedBinanceQuery(params, apiSecret);
  const response = await fetch(`${BINANCE_BASE}${path}?${query.toString()}`, {
    method: "GET",
    cache: "no-store",
    headers: { "X-MBX-APIKEY": apiKey },
  });
  const data = await parseJson<T & { msg?: string; code?: number }>(response, "Binance");
  if (!response.ok) throw new Error(data.msg || `Binance request failed (${response.status})`);
  return data;
}

export async function binancePost<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined>,
  apiKey: string,
  apiSecret: string
): Promise<T> {
  const query = signedBinanceQuery(params, apiSecret);
  const response = await fetch(`${BINANCE_BASE}${path}?${query.toString()}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "X-MBX-APIKEY": apiKey,
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
  const data = await parseJson<T & { msg?: string; code?: number }>(response, "Binance");
  if (!response.ok) throw new Error(data.msg || `Binance request failed (${response.status})`);
  return data;
}

export async function binancePublicGet<T>(path: string): Promise<T> {
  const response = await fetch(`${BINANCE_BASE}${path}`, { cache: "no-store" });
  const data = await parseJson<T & { msg?: string }>(response, "Binance");
  if (!response.ok) throw new Error(data.msg || `Binance request failed (${response.status})`);
  return data;
}

type OkxEnvelope<T> = { code: string; msg: string; data: T };

export async function okxGet<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  apiKey: string,
  apiSecret: string,
  passphrase: string
): Promise<T> {
  const query = new URLSearchParams();
  Object.entries(params)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([key, value]) => query.set(key, String(value)));
  const requestPath = `${path}${query.size ? `?${query.toString()}` : ""}`;
  const timestamp = new Date().toISOString();
  const signature = createHmac("sha256", apiSecret)
    .update(`${timestamp}GET${requestPath}`)
    .digest("base64");

  const response = await fetch(`${OKX_BASE}${requestPath}`, {
    method: "GET",
    cache: "no-store",
    headers: {
      "OK-ACCESS-KEY": apiKey,
      "OK-ACCESS-SIGN": signature,
      "OK-ACCESS-TIMESTAMP": timestamp,
      "OK-ACCESS-PASSPHRASE": passphrase,
      "Content-Type": "application/json",
    },
  });
  const envelope = await parseJson<OkxEnvelope<T>>(response, "OKX");
  if (!response.ok || envelope.code !== "0") {
    throw new Error(envelope.msg || `OKX request failed (${response.status})`);
  }
  return envelope.data;
}

let lastKrakenNonce = 0;
function nextKrakenNonce() {
  const now = Date.now() * 1000;
  lastKrakenNonce = Math.max(now, lastKrakenNonce + 1);
  return String(lastKrakenNonce);
}

type KrakenEnvelope<T> = { error: string[]; result: T };

export async function krakenPost<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  apiKey: string,
  apiSecret: string
): Promise<T> {
  const nonce = nextKrakenNonce();
  const body = new URLSearchParams({ nonce });
  Object.entries(params)
    .filter(([, value]) => value !== undefined)
    .forEach(([key, value]) => body.set(key, String(value)));
  const bodyString = body.toString();
  const hash = createHash("sha256").update(`${nonce}${bodyString}`).digest();
  let secret: Buffer;
  try {
    secret = Buffer.from(apiSecret, "base64");
  } catch {
    throw new Error("Invalid Kraken private key format");
  }
  const signature = createHmac("sha512", secret)
    .update(Buffer.concat([Buffer.from(path), hash]))
    .digest("base64");

  const response = await fetch(`${KRAKEN_BASE}${path}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "API-Key": apiKey,
      "API-Sign": signature,
      "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
    },
    body: bodyString,
  });
  const envelope = await parseJson<KrakenEnvelope<T>>(response, "Kraken");
  if (!response.ok || envelope.error?.length) {
    throw new Error(envelope.error?.join(", ") || `Kraken request failed (${response.status})`);
  }
  return envelope.result;
}
