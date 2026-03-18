# Status Gasless Deployer — Research Report

## 1. Status Network Documentation

### Network Details (Status Sepolia Testnet)

| Parameter | Value |
|---|---|
| **Network Name** | Status Network Testnet |
| **Chain ID** | `1660990954` (Hex: `0x6300b5ea`) |
| **RPC Endpoint** | `https://public.sepolia.rpc.status.network` |
| **Currency Symbol** | ETH |
| **Block Explorer** | https://sepoliascan.status.network (Blockscout-based) |
| **Bridge** | https://bridge.status.network |
| **Faucet** | https://faucet.status.network |
| **EVM Version** | Paris |
| **Block Time** | ~2 seconds |
| **Total Transactions** | ~26.5M (as of Mar 2026) |
| **Total Addresses** | ~1.35M |

**Sources:**
- https://docs.status.network/overview/general-info/network-details
- https://docs.status.network/tools/core-infrastructure/rpc-endpoints

### How Gasless Transactions Work at the Protocol Level

Status Network is the **first natively gasless Ethereum L2**. It is **NOT** using paymasters or relayers. Gasless transactions are enforced **at the protocol level** through a modified sequencer.

**Key mechanism:**
1. Users send standard EVM transactions with `gasPrice=0` / `maxFeePerGas=0`.
2. The sequencer has an **RLN Verifier plugin** (Besu plugin) that validates transactions using zero-knowledge Rate Limiting Nullifier (RLN) proofs.
3. An **RLN Prover Service** generates ZK proofs for each transaction and streams them via gRPC to the sequencer.
4. The sequencer matches proofs to transactions by hash and validates quota limits.
5. If the user has available Karma quota → transaction is included for free.
6. If the user exceeds their quota → they're added to a Deny List and must pay premium gas.

**The single source of truth for gas fees is `linea_estimateGas` RPC method** (not standard `eth_gasPrice` or `eth_estimateGas`). This Linea-native method has been extended by Status Network to return Karma-aware fee fields:
- For eligible users: `baseFeePerGas=0x0`, `priorityFeePerGas=0x0`
- For deny-listed users: premium multiplied fees

**Source:** https://docs.status.network/overview/general-info/gasless-transactions

---

## 2. RLN (Rate Limiting Nullifier)

### How RLN Replaces Gas Fees

RLN is a **zero-knowledge spam prevention system** developed by Vac (https://vac.dev/rln). Instead of using economic costs (gas fees) to prevent spam, it uses **cryptographic rate limits**:

1. **Group Membership:** Users are registered in an RLN membership group (Sparse Merkle Tree, height 20, supporting ~1M accounts).
2. **ZK Proofs:** Each transaction requires a ZK proof that the sender is a valid member and hasn't exceeded their rate limit.
3. **Shamir's Secret Sharing:** Users hold a secret key. If they exceed their limit within an epoch, their secret becomes recoverable → leading to **penalties** (Deny List inclusion, slashing).
4. **Nullifier Tracking:** The sequencer tracks nullifiers to prevent double-spending and detect rate limit violations.

**Architecture components:**
- **Registrar Service**: Listens for Karma allocation events and onboards users to RLN membership
- **RLN Prover Service**: Generates ZK proofs using Zerokit library, streams via gRPC
- **Karma API Service**: Tracks per-epoch transaction counts and tier status
- **RLN Verifier (Besu plugin)**: Verifies proofs, enforces quotas, manages Deny List

**Source:** https://docs.status.network/overview/general-info/gasless-transactions

### Karma Tiers and Throughput Limits

Karma ($KARMA) is a **non-transferable (soulbound) ERC-20 token**. Each address earns Karma through network participation. Higher Karma = higher gasless transaction quota.

**Current Testnet Tier Model:**

| Tier | Daily Quota | Equivalent Rate | Karma Range |
|---|---|---|---|
| Entry | 1 tx/day | 1 tx every 24 hours | 1–2 |
| Newbie | 5 tx/day | 1 tx every ~5 hours | 2–49 |
| Basic | 15 tx/day | 1 tx every 90 minutes | 50–499 |
| Active | 96 tx/day | 1 tx every 15 minutes | 500–4,999 |
| Regular | 480 tx/day | 1 tx every 3 minutes | 5,000–19,999 |
| Power User | 960 tx/day | 1 tx every 90 seconds | 20,000–99,999 |
| Pro User | 10,080 tx/day | 1 tx every 9 seconds | 100,000–499,999 |
| High-Throughput | 108,000 tx/day | 1 TPS | 500,000–4,999,999 |
| S-Tier | 240,000 tx/day | 5 TPS | 5,000,000–9,999,999 |
| Legendary | 480,000 tx/day | 10 TPS | 10,000,000+ |

**How Karma is Earned (6 mechanisms):**
1. Staking SNT
2. Bridging yield-bearing assets (ETH, DAI)
3. Providing liquidity on native DEX
4. Building/using applications (tx volume)
5. Paying premium gas fees (when over quota)
6. Direct donations to public funding pool

**Key Contracts (Testnet):**
- **Karma Token:** `0x7ec5Dc75D09fAbcD55e76077AFa5d4b77D112fde`
- **KarmaTiers:** `0xc7fCD786a161f42bDaF66E18a67C767C23cFd30C`
- **KarmaNFT:** `0xf78d58742840C0ee00b17EE062855392d10a0305`
- **StakeManager:** `0x5cDf1646E4c1D21eE94DED1DA8da3Ca450dc96D1`

**Sources:**
- https://docs.status.network/overview/tokenomics/karmic-tokenomics
- https://docs.status.network/overview/general-info/contract-addresses/testnet-contracts

---

## 3. Existing Status Network Projects

### Official Repository

- **Status Network Monorepo:** https://github.com/status-im/status-network-monorepo
  - 3,034 commits, 4 releases (latest: v1.2.0 Abrasax, Mar 16 2026)
  - Languages: Java 26.6%, Go 26.3%, TypeScript 16%, Kotlin 12.8%, Solidity 10.7%, Rust 4.7%
  - Contains: Besu plugins, bridge UI, coordinator, contracts, prover, SDK

### Key Sub-projects
- **Staking/Karma contracts:** https://github.com/vacp2p/staking-reward-streamer
- **RLN Zerokit:** https://github.com/vacp2p/zerokit
- **RLN Prover Service:** Referenced as `vacp2p/status-rln-prover`

### Hackathon Context
- No existing "Status Gasless Deployer" hackathon submissions found — this is a novel project opportunity
- Official docs provide deployment tutorials (Remix, Hardhat, Foundry, Scaffold-ETH 2)
- Community: https://t.me/statusl2

---

## 4. Smart Contract Deployment on Status Sepolia

### Key Finding: Fully EVM-Compatible

Standard Ethereum toolchains work without modification. Only special consideration: `evmVersion: "paris"`.

### Hardhat Configuration

```typescript
const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: { evmVersion: "paris" },
  },
  networks: {
    statusTestnet: {
      url: "https://public.sepolia.rpc.status.network",
      chainId: 1660990954,
      accounts: [process.env.PRIVATE_KEY || ""],
    },
  },
};
```

### Foundry Configuration

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc = "0.8.24"
evm_version = "paris"

[rpc_endpoints]
status_testnet = "https://public.sepolia.rpc.status.network"
```

### Special Considerations vs Standard EVM

| Consideration | Detail |
|---|---|
| **EVM Version** | Must use `paris` (not `shanghai` or later) |
| **Gas Price** | Can be `0` for gasless eligible users |
| **Gas estimation** | Use `linea_estimateGas` instead of `eth_estimateGas` |
| **RPC rate limits** | 10 req/sec, 100K req/day per IP on public endpoint |
| **Contract verification** | Via Blockscout at https://sepoliascan.status.network/contract-verification |
| **Faucet requirement** | Need 0.01 ETH on mainnet to use faucet; or bridge from Sepolia |

### Utility Contracts Available
- **Multicall3:** `0xcA11bde05977b3631167028862bE2a173976CA11`
- **CREATE2 Proxy:** `0x4e59b44847b379578588920cA78FbF26c0B4956C`
- **Safe Singleton Factory:** `0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7`

**Sources:**
- https://docs.status.network/build-for-karma/deploying-contracts/using-hardhat
- https://docs.status.network/build-for-karma/deploying-contracts/using-foundry

---

## 5. Gasless Transaction Proof

### How to Prove a Transaction Was Gasless

**Fields proving gasless execution on the explorer:**

| Field | Expected Value |
|---|---|
| **Transaction fee** | `0 ETH` |
| **Gas price** | `0 ETH (0 Gwei)` |
| **Gas usage** | Non-zero (e.g., `21,000`) — proves work was done |
| **Base fee** | `0` Gwei |
| **Status** | `Success` |

### Explorer URL Format

```
https://sepoliascan.status.network/tx/{transaction_hash}
```

**Example verified gasless transaction:**
https://sepoliascan.status.network/tx/0x85678569430389a0b91030edfb65e571ebc31db026da18e207978c2842250dba

### Programmatic Verification

```javascript
const tx = await provider.getTransaction(txHash);
// tx.gasPrice === 0n  OR  tx.maxFeePerGas === 0n
// tx.maxPriorityFeePerGas === 0n

const receipt = await provider.getTransactionReceipt(txHash);
// receipt.gasUsed > 0  (proves actual computation)
// receipt.effectiveGasPrice === 0n  (confirms zero-cost)
// receipt.status === 1  (success)
```

### linea_estimateGas Verification

```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{
    "jsonrpc":"2.0","id":1,
    "method":"linea_estimateGas",
    "params":[{"from":"0xYOUR_ADDRESS","to":"0xCONTRACT","data":"0x...","value":"0x0"}]
  }' \
  https://public.sepolia.rpc.status.network
# Expected for gasless: {"gasLimit":"0x...","baseFeePerGas":"0x0","priorityFeePerGas":"0x0"}
```

---

## 6. Implementation Summary for Half-Day Build

### Recommended Build Plan

1. **Setup** (~30 min): Init Hardhat/Foundry, get testnet ETH, configure EVM paris
2. **Smart Contract** (~1 hr): Write, compile, deploy simple contract
3. **Gasless Proof** (~1 hr): Execute txs, capture gasless evidence from explorer + RPC
4. **Documentation/Demo** (~30 min): README with explorer links, config reference

### Key Technical Reminders
- Always use `linea_estimateGas` with `from` parameter
- Always set `evmVersion: "paris"`
- RPC: `https://public.sepolia.rpc.status.network`
- No paymaster or relayer needed — gasless is native protocol feature
