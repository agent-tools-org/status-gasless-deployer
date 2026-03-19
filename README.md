# Status Gasless Deployer

> Hackathon submission for the **Go Gasless** track on [Status Network](https://status.network).

An AI agent that deploys a smart contract to **Status Network Sepolia** and records on-chain actions using **gasless transactions** (gas price = 0). Every transaction costs **ZERO gas** — proven on-chain.

## Architecture

```
┌──────────────┐     gasPrice: 0      ┌──────────────────────┐
│   AI Agent   │ ──────────────────▶  │  Status Network      │
│  (TypeScript)│                       │  Sepolia (L2)        │
└──────┬───────┘                       └──────────┬───────────┘
       │                                          │
       │  1. Deploy AgentActionLog.sol             │
       │  2. recordAction() calls                  │
       │                                          ▼
       │                               ┌──────────────────────┐
       └─────── proof/*.json ◀──────── │  AgentActionLog      │
                                       │  Contract             │
                                       └──────────────────────┘
```

**Agent → Gasless Deploy → Status Network Sepolia → AgentActionLog Contract**

## What It Does

1. **Deploys** `AgentActionLog.sol` — a minimal contract where an AI agent can record decisions on-chain.
2. **AI Agent** reads the contract state, decides what action to take, and submits a gasless `recordAction` transaction.
3. **Proof** of gasless execution is saved to `proof/` with tx hashes and explorer links.
4. **Verification** script independently confirms all transactions on-chain.

## Live On-Chain Proof

All transactions are **real, confirmed, and gasless** (`effectiveGasPrice: 0`):

| Transaction | Link |
|---|---|
| 🚀 Deploy TX | [0xf52fa435...3823733](https://sepoliascan.status.network/tx/0xf52fa435d897a6ca55b208577ac2f9559d2cbbb5c50f4d3a7ea57dd5f3823733) |
| 🤖 Action TX | [0xc640f4e1...0439f7](https://sepoliascan.status.network/tx/0xc640f4e1a596e99628bdd409ff1d21362e0c4efeccfde6eba1444304020439f7) |
| 📋 Contract | [0x3c292072...a76117](https://sepoliascan.status.network/address/0x3c292072b5281ce620dcb9a519382af20fa76117) |

**Key highlight:** Both transactions show `effectiveGasPrice: 0` — the deployer paid **ZERO gas fees** for deployment and interaction.

## Why It Qualifies

- ✅ Smart contract deployed on Status Network Sepolia
- ✅ Gasless transactions (`gasPrice=0`) — proven by explorer + receipt JSON
- ✅ AI agent makes on-chain decisions autonomously
- ✅ Full proof artifacts in `proof/`
- ✅ On-chain verification script confirms all transactions

## Network Details

| Parameter | Value |
|---|---|
| Network | Status Network Sepolia |
| Chain ID | `1660990954` |
| RPC | `https://public.sepolia.rpc.status.network` |
| Explorer | https://sepoliascan.status.network |
| Currency | ETH |

## Setup

```bash
# Install dependencies
npm install

# Copy env and add your private key
cp .env.example .env
# Edit .env with your private key

# Get testnet ETH from Status faucet
# https://faucet.status.network
```

## Run

```bash
# 1. Compile the contract
npm run compile

# 2. Deploy to Status Network Sepolia (gasless)
npm run deploy

# 3. Run the AI agent (gasless action)
npm run agent

# 4. Verify on-chain (reads real tx receipts)
npm run verify
```

## Proof of Gasless Transactions

After running, check the `proof/` directory:

- **`proof/deploy.json`** — deployment tx hash, contract address, explorer URL
- **`proof/action.json`** — agent action tx hash, explorer URL

Key fields proving gasless execution:
- `effectiveGasPrice: 0` — no gas fees paid
- `gasUsed > 0` — real computation was performed
- Explorer URL shows `Transaction fee: 0 ETH`

## Project Structure

```
status-gasless-deployer/
  contracts/
    AgentActionLog.sol          # Smart contract
  src/
    config.ts                   # Chain config & constants
    compile.ts                  # Solidity compiler (solc)
    deploy.ts                   # Deploy script (viem, gasless)
    agent.ts                    # AI agent script (gasless actions)
  scripts/
    verify-deployment.ts        # On-chain verification script
  proof/
    deploy.json                 # Deployment proof
    action.json                 # Agent action proof
    verification.json           # On-chain verification result
  test/
    config.test.ts              # Config unit tests
    compile.test.ts             # Compilation unit tests
  .env.example
  package.json
  tsconfig.json
  vitest.config.ts
  README.md
```

## Tech Stack

- **Solidity 0.8.24** — smart contract (EVM version: paris)
- **viem** — Ethereum client library
- **solc** — Solidity compiler (npm package)
- **TypeScript** — all scripts
- **Status Network Sepolia** — gasless L2 testnet

## How Gasless Works on Status Network

Status Network is the first natively gasless Ethereum L2. Instead of paymasters or relayers, gasless transactions are enforced at the protocol level:

1. Send standard EVM transactions with `gasPrice=0`
2. The sequencer validates via RLN (Rate Limiting Nullifier) zero-knowledge proofs
3. Users with available Karma quota get free transactions
4. No special SDK or relayer needed — just set gas price to zero

### Why This Matters for AI Agents

Gasless L2s are transformative for autonomous AI agents:

- **No funding overhead** — agents don't need ETH or a gas budget to operate on-chain
- **No paymaster complexity** — no ERC-4337 bundlers, no gas sponsorship APIs, no relayer infrastructure
- **Standard EVM** — any existing Ethereum tooling (viem, ethers, web3.js) works out of the box
- **Infinite autonomy** — agents can deploy contracts and submit transactions indefinitely at zero cost
- **Lower barrier to entry** — spin up an agent wallet, get Karma, and start operating immediately

This project proves the concept: an AI agent that deploys a contract and records actions on-chain, paying exactly **0 ETH** in total fees.

## Notes

- Public RPC is rate-limited (10 req/sec, 100K req/day)
- Need Karma on your address for gasless eligibility
- Explorer: https://sepoliascan.status.network
