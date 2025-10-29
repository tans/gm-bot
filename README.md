# 🌞 gm-bot

**gm-bot** is an on-chain reward bot that automatically sends `$GM` tokens to users who greet with "gm" — just like a blockchain-powered good morning exchange.

It verifies token holdings, ensures fair distribution, and prevents duplicate claims.
Built with **Bun**, **viem**, and **BSC**.

---

## ✨ Features

- 🔍 Verifies wallet balance (≥ 10,000 $GM)
- 🎁 Sends random $GM rewards (10–500 tokens)
- 🧱 One-time claim per wallet or Twitter handle
- ⚡ Fast & native — powered by **Bun** and **bun:sqlite**
- 🪙 Fully on-chain via **viem** (Binance Smart Chain)

---

## ⚙️ Setup

### 1. Clone the repo

```bash
git clone https://github.com/yourname/gm-bot.git
cd gm-bot
````

### 2. Install dependencies

```bash
bun install
```

### 3. Create a `.env` file

```env
PRIVATE_KEY=your_wallet_private_key
RPC_URL=https://bsc-dataseed1.binance.org
GM_CONTRACT=0x4444b33f8d84f37c08b9487ff2efb8c908496b34
```

### 4. Run the bot

```bash
bun run index.ts <twitter_handle> <wallet_address>
```

Example:

```bash
bun run index.ts @elonmusk 0xAbCdEf1234567890abcdef1234567890abcdef12
```

Output:

```
✅ Sent 253 $GM to @elonmusk (0xAbCdEf...)
tx: 0x7f8c...aa31
```

---

## 🧩 Tech Stack

* [**Bun**](https://bun.sh/) – Fast JavaScript runtime with built-in SQLite
* [**viem**](https://viem.sh/) – Type-safe Ethereum/BSC interaction library
* **BSC (Binance Smart Chain)** – Network for $GM token
* **bun:sqlite** – Built-in persistent storage (no external deps)

---

## 🧠 How It Works

1. User sends their wallet and Twitter handle.
2. The bot checks the wallet’s $GM balance on BSC.
3. If balance ≥ 10,000 $GM → sends a random 10–500 $GM reward.
4. Stores claim record locally to prevent duplicates.

---

## 🛠️ Example Code Snippet

```ts
await sendGm("@user", "0x1234...");
```

Result:

```
✅ Sent 42 $GM
tx: 0xabcd...7890
```

---

## 📜 License

MIT © 2025 — gm-bot contributors
Feel free to fork, modify, and make your own $GM universe 🌍

---

## 💬 Community

💡 “Say gm to me, I’ll send you $GM back.”
Join the gm movement, spread positivity — on-chain ☀️


@gmbotcc
