import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@trustpoint.com";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error("Set ADMIN_SEED_PASSWORD to a secure password of at least 12 characters");
  }
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    // Seeding is safe to run during each deployment. Never reset an existing
    // administrator's password from a build environment variable.
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      name: "Platform Owner",
      role: "superadmin",
      isActive: true,
    },
  });
  console.log("Admin created:", admin.email);

  // Deposit methods — addresses intentionally empty (admin sets them)
  const methods = [
    { name: "Bitcoin", slug: "btc", network: "Bitcoin", symbol: "BTC", minDeposit: 50, confirmationTime: "1-3 confirmations", isRecommended: false, sortOrder: 1, description: "Send BTC to the address provided. Network fees apply." },
    { name: "USDT (TRC20)", slug: "usdt-trc20", network: "TRC20 (Tron)", symbol: "USDT", minDeposit: 10, confirmationTime: "1-20 confirmations", isRecommended: true, sortOrder: 0, description: "Recommended. Low fees. Send only USDT on TRC20 network." },
    { name: "USDT (ERC20)", slug: "usdt-erc20", network: "ERC20 (Ethereum)", symbol: "USDT", minDeposit: 20, confirmationTime: "12-35 confirmations", isRecommended: false, sortOrder: 2, description: "Send only USDT on Ethereum ERC20 network. Higher gas fees." },
    { name: "Ethereum", slug: "eth", network: "Ethereum", symbol: "ETH", minDeposit: 30, confirmationTime: "12-35 confirmations", isRecommended: false, sortOrder: 3, description: "Send ETH to the address provided." },
    { name: "Solana", slug: "sol", network: "Solana", symbol: "SOL", minDeposit: 15, confirmationTime: "1-2 confirmations", isRecommended: false, sortOrder: 4, description: "Fast and low-fee. Send SOL on Solana network." },
    { name: "USDC (Solana)", slug: "usdc-sol", network: "Solana", symbol: "USDC", minDeposit: 10, confirmationTime: "1-2 confirmations", isRecommended: false, sortOrder: 5, description: "Send USDC on Solana network only." },
    { name: "PayPal", slug: "paypal", network: null, symbol: "USD", minDeposit: 25, confirmationTime: "Manual review 1-24h", isRecommended: false, sortOrder: 6, description: "PayPal transfers are reviewed manually." },
  ];

  for (const m of methods) {
    await prisma.depositMethod.upsert({
      where: { slug: m.slug },
      update: {},
      create: { ...m, walletAddress: null, isEnabled: true },
    });
  }
  console.log("Deposit methods seeded (addresses empty — set in Admin Panel)");

  // Withdrawal methods
  const wMethods = [
    { name: "Bitcoin", slug: "btc", network: "Bitcoin", symbol: "BTC", minAmount: 50, fee: 5, processingTime: "24-48 hours" },
    { name: "USDT (TRC20)", slug: "usdt-trc20", network: "TRC20", symbol: "USDT", minAmount: 20, fee: 2, processingTime: "1-6 hours" },
    { name: "USDT (ERC20)", slug: "usdt-erc20", network: "ERC20", symbol: "USDT", minAmount: 30, fee: 8, processingTime: "6-24 hours" },
    { name: "Ethereum", slug: "eth", network: "Ethereum", symbol: "ETH", minAmount: 40, fee: 5, processingTime: "6-24 hours" },
    { name: "Solana", slug: "sol", network: "Solana", symbol: "SOL", minAmount: 15, fee: 1, processingTime: "1-4 hours" },
  ];

  for (const m of wMethods) {
    await prisma.withdrawalMethod.upsert({
      where: { slug: m.slug },
      update: {},
      create: { ...m, isEnabled: true, feeType: "fixed", sortOrder: 0 },
    });
  }
  console.log("Withdrawal methods seeded");

  // Platform settings
  const settings = [
    { key: "platform_name", value: "Trustpoint" },
    { key: "support_email", value: "" },
    { key: "support_telegram", value: "" },
    { key: "maintenance_mode", value: "false" },
    { key: "min_trade_amount", value: "10" },
    { key: "copy_trading_master_name", value: "TrustPointFX" },
    { key: "copy_trading_bybit_url", value: "" },
    { key: "copy_trading_enabled", value: "true" },
  ];
  for (const s of settings) {
    await prisma.platformSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // AI chat settings
  await prisma.aiChatSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      isEnabled: true,
      systemPrompt:
        "You are TrustPoint support assistant. Be helpful, professional, and concise. If the user needs human help, offer to connect them to a support agent.",
      welcomeMessage: "Hi! I'm the TrustPoint AI assistant. How can I help you today?",
      handoffKeywords: "human,agent,support,speak to someone,real person",
    },
  });

  console.log("Seed complete.");
  console.log("────────────────────────────────────────");
  console.log("Admin login:", adminEmail);
  console.log("Admin password configured from ADMIN_SEED_PASSWORD.");
  console.log("────────────────────────────────────────");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
