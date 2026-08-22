import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "crypto";

const BYBIT_API_BASE = "https://api.bybit.com";
const RECV_WINDOW = "5000";

function encryptionKey() {
  const material = process.env.BYBIT_CONNECTION_ENCRYPTION_KEY || process.env.USER_JWT_SECRET;
  if (!material) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("BYBIT_CONNECTION_ENCRYPTION_KEY or USER_JWT_SECRET must be configured");
    }
    return createHash("sha256").update("dev-bybit-connection-key-change-me").digest();
  }
  return createHash("sha256").update(material).digest();
}

export function encryptCredential(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, encrypted].map((part) => part.toString("base64url")).join(".");
}

export function decryptCredential(value: string) {
  const [ivPart, tagPart, encryptedPart] = value.split(".");
  if (!ivPart || !tagPart || !encryptedPart) throw new Error("Invalid encrypted credential");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(ivPart, "base64url")
  );
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedPart, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

export type BybitEnvelope<T> = {
  retCode: number;
  retMsg: string;
  result: T;
  time?: number;
};

async function parseBybit<T>(response: Response) {
  let data: BybitEnvelope<T>;
  try {
    data = (await response.json()) as BybitEnvelope<T>;
  } catch {
    throw new Error("Bybit returned an unreadable response");
  }

  if (!response.ok || data.retCode !== 0) {
    const message = data.retMsg || `Bybit request failed (${response.status})`;
    throw new Error(message);
  }
  return data.result;
}

export async function bybitGet<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  apiKey: string,
  apiSecret: string
): Promise<T> {
  const search = new URLSearchParams();
  Object.entries(params)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([key, value]) => search.set(key, String(value)));

  const queryString = search.toString();
  const timestamp = Date.now().toString();
  const payload = `${timestamp}${apiKey}${RECV_WINDOW}${queryString}`;
  const signature = createHmac("sha256", apiSecret).update(payload).digest("hex");
  const url = `${BYBIT_API_BASE}${path}${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    headers: {
      "X-BAPI-API-KEY": apiKey,
      "X-BAPI-TIMESTAMP": timestamp,
      "X-BAPI-RECV-WINDOW": RECV_WINDOW,
      "X-BAPI-SIGN": signature,
      "Content-Type": "application/json",
    },
  });
  return parseBybit<T>(response);
}

export async function bybitPost<T>(
  path: string,
  body: Record<string, unknown>,
  apiKey: string,
  apiSecret: string
): Promise<T> {
  const timestamp = Date.now().toString();
  const bodyString = JSON.stringify(body);
  const payload = `${timestamp}${apiKey}${RECV_WINDOW}${bodyString}`;
  const signature = createHmac("sha256", apiSecret).update(payload).digest("hex");

  const response = await fetch(`${BYBIT_API_BASE}${path}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "X-BAPI-API-KEY": apiKey,
      "X-BAPI-TIMESTAMP": timestamp,
      "X-BAPI-RECV-WINDOW": RECV_WINDOW,
      "X-BAPI-SIGN": signature,
      "Content-Type": "application/json",
    },
    body: bodyString,
  });
  return parseBybit<T>(response);
}

export function connectionSettingKey(userId: string) {
  return `bybit_connection:${userId}`;
}

export type StoredBybitConnection = {
  apiKey: string;
  apiSecret: string;
  apiKeyHint: string;
  connectedAt: string;
  lastSyncedAt?: string;
  tradeEnabled?: boolean;
  withdrawalsEnabled?: boolean;
};

export function maskApiKey(apiKey: string) {
  if (apiKey.length <= 8) return "••••••••";
  return `${apiKey.slice(0, 4)}••••${apiKey.slice(-4)}`;
}
