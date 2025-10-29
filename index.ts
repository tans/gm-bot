import {
  createPublicClient,
  createWalletClient,
  http,
  parseUnits,
  formatUnits,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { bsc } from "viem/chains";
import { Database } from "bun:sqlite";
import dotenv from "dotenv";
dotenv.config();

// === 环境变量 ===
const { PRIVATE_KEY, RPC_URL, GM_CONTRACT } = process.env;
if (!PRIVATE_KEY || !RPC_URL || !GM_CONTRACT) {
  console.error("❌ 请先配置 .env 中的 PRIVATE_KEY / RPC_URL / GM_CONTRACT");
  process.exit(1);
}

// === 初始化 viem 客户端 ===
const account = privateKeyToAccount(PRIVATE_KEY as `0x${string}`);
const publicClient = createPublicClient({
  chain: bsc,
  transport: http(RPC_URL),
});
const walletClient = createWalletClient({
  account,
  chain: bsc,
  transport: http(RPC_URL),
});

// === ERC20 ABI ===
const erc20Abi = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "transfer",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    name: "decimals",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint8" }],
  },
];

// === 初始化 SQLite (内置于 Bun) ===
const db = new Database("gm-echo.sqlite");
db.run(`
  CREATE TABLE IF NOT EXISTS sent (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    twitter TEXT UNIQUE,
    wallet TEXT UNIQUE,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// === 发放逻辑 ===
async function sendGm(twitter: string, wallet: string) {
  const exists = db
    .query("SELECT * FROM sent WHERE twitter=? OR wallet=?")
    .get(twitter, wallet);
  if (exists) {
    console.log(`⚠️ ${twitter} (${wallet}) 已领取过。`);
    return;
  }

  const decimals = await publicClient.readContract({
    address: GM_CONTRACT as `0x${string}`,
    abi: erc20Abi,
    functionName: "decimals",
  });

  const balance = await publicClient.readContract({
    address: GM_CONTRACT as `0x${string}`,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [wallet as `0x${string}`],
  });

  const humanBalance = Number(
    formatUnits(balance as bigint, decimals as number),
  );

  if (humanBalance < 10_000) {
    console.log(
      `🚫 ${wallet} 持有 ${humanBalance.toFixed(2)} $GM，不满足 10k 要求。`,
    );
    return;
  }

  const amount = Math.floor(Math.random() * (500 - 10 + 1)) + 10;
  const txHash = await walletClient.writeContract({
    address: GM_CONTRACT as `0x${string}`,
    abi: erc20Abi,
    functionName: "transfer",
    args: [
      wallet as `0x${string}`,
      parseUnits(amount.toString(), decimals as number),
    ],
  });

  db.query("INSERT INTO sent (twitter, wallet) VALUES (?, ?)").run(
    twitter,
    wallet,
  );

  console.log(`✅ 已向 ${twitter} (${wallet}) 发送 ${amount} $GM`);
  console.log(`tx: ${txHash}`);
}

// === CLI 调用 ===
const [, , twitter, wallet] = process.argv;
if (!twitter || !wallet) {
  console.log("用法: bun run index.ts <twitter用户名> <钱包地址>");
  process.exit(1);
}

await sendGm(twitter, wallet);
