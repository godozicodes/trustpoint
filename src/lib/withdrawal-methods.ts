export type WithdrawalMethodKind = "crypto" | "payment" | "bank";

export type WithdrawalMethodDefinition = {
  name: string;
  slug: string;
  network: string | null;
  symbol: string;
  kind: WithdrawalMethodKind;
  destinationLabel: string;
  destinationPlaceholder: string;
  memoLabel?: string;
  memoRequired?: boolean;
  minAmount: number;
  fee: number;
  processingTime: string;
  sortOrder: number;
};

const paymentRows = [
  ["PayPal", "paypal", "PayPal email", "name@example.com"],
  ["Cash App", "cash-app", "Cash App $cashtag", "$cashtag"],
  ["Zelle", "zelle", "Zelle email or phone", "Email address or international phone number"],
  ["Venmo", "venmo", "Venmo username", "@username"],
  ["Wise", "wise", "Wise email or account details", "Enter your Wise email or account details"],
  ["Revolut", "revolut", "Revolut username or account details", "@revtag or account details"],
  ["Skrill", "skrill", "Skrill email", "name@example.com"],
  ["Neteller", "neteller", "Neteller email or account ID", "Email address or account ID"],
  ["Payoneer", "payoneer", "Payoneer email", "name@example.com"],
] as const;

const paymentMethods: WithdrawalMethodDefinition[] = paymentRows.map(([name, slug, destinationLabel, destinationPlaceholder], index) => ({
  name,
  slug,
  network: null,
  symbol: "USD",
  kind: "payment" as const,
  destinationLabel,
  destinationPlaceholder,
  minAmount: 20,
  fee: 2,
  processingTime: "1-3 business days",
  sortOrder: index + 1,
}));

const cryptoRows = [
  ["Bitcoin", "btc-bitcoin", "Bitcoin", "BTC", false],
  ["Ethereum", "eth-ethereum", "Ethereum (ERC20)", "ETH", false],
  ["Ethereum", "eth-base", "Base", "ETH", false],
  ["Ethereum", "eth-arbitrum", "Arbitrum One", "ETH", false],
  ["USDT", "usdt-trc20", "Tron (TRC20)", "USDT", false],
  ["USDT", "usdt-erc20", "Ethereum (ERC20)", "USDT", false],
  ["USDT", "usdt-bep20", "BNB Smart Chain (BEP20)", "USDT", false],
  ["USDT", "usdt-solana", "Solana", "USDT", false],
  ["USDT", "usdt-polygon", "Polygon", "USDT", false],
  ["USDC", "usdc-erc20", "Ethereum (ERC20)", "USDC", false],
  ["USDC", "usdc-solana", "Solana", "USDC", false],
  ["USDC", "usdc-base", "Base", "USDC", false],
  ["USDC", "usdc-arbitrum", "Arbitrum One", "USDC", false],
  ["USDC", "usdc-polygon", "Polygon", "USDC", false],
  ["BNB", "bnb-bep20", "BNB Smart Chain (BEP20)", "BNB", false],
  ["Solana", "sol-solana", "Solana", "SOL", false],
  ["XRP", "xrp-xrpl", "XRP Ledger", "XRP", true],
  ["Stellar", "xlm-stellar", "Stellar", "XLM", true],
  ["Litecoin", "ltc-litecoin", "Litecoin", "LTC", false],
  ["Bitcoin Cash", "bch-bitcoin-cash", "Bitcoin Cash", "BCH", false],
  ["Dogecoin", "doge-dogecoin", "Dogecoin", "DOGE", false],
  ["Cardano", "ada-cardano", "Cardano", "ADA", false],
  ["TRON", "trx-tron", "Tron", "TRX", false],
  ["Polkadot", "dot-polkadot", "Polkadot", "DOT", false],
  ["Avalanche", "avax-c-chain", "Avalanche C-Chain", "AVAX", false],
  ["Polygon", "matic-polygon", "Polygon", "POL", false],
  ["Toncoin", "ton-ton", "TON", "TON", true],
  ["Ethereum Classic", "etc-ethereum-classic", "Ethereum Classic", "ETC", false],
  ["Dash", "dash-dash", "Dash", "DASH", false],
  ["Monero", "xmr-monero", "Monero", "XMR", true],
] as const;

const cryptoMethods: WithdrawalMethodDefinition[] = cryptoRows.map(([name, slug, network, symbol, memoRequired], index) => ({
  name,
  slug,
  network,
  symbol,
  kind: "crypto" as const,
  destinationLabel: "Wallet address",
  destinationPlaceholder: `Enter the ${network} wallet address`,
  memoLabel: memoRequired ? "Memo / tag (required)" : "Memo / tag (optional)",
  memoRequired: Boolean(memoRequired),
  minAmount: 20,
  fee: 2,
  processingTime: "1-24 hours",
  sortOrder: 100 + index,
}));

export const withdrawalMethods: WithdrawalMethodDefinition[] = [
  ...paymentMethods,
  {
    name: "International wire transfer",
    slug: "international-wire",
    network: "SWIFT",
    symbol: "USD",
    kind: "bank",
    destinationLabel: "International bank details",
    destinationPlaceholder: "Beneficiary name, bank name, account/IBAN, SWIFT/BIC and bank address",
    minAmount: 100,
    fee: 25,
    processingTime: "2-5 business days",
    sortOrder: 20,
  },
  ...cryptoMethods,
];

export const withdrawalMethodBySlug = new Map(withdrawalMethods.map((method) => [method.slug, method]));
