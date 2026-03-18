# Status Gasless Deployer

> Hackathon submission for the **Go Gasless** track on [Status Network](https://status.network).

An AI agent that deploys a smart contract to **Status Network Sepolia** and records on-chain actions using **gasless transactions** (gas price = 0).

## What It Does

1. **Deploys** `AgentActionLog.sol` — a minimal contract where an AI agent can record decisions on-chain.
2. **AI Agent** reads the contract state, decides what action to take, and submits a gasless `recordAction` transaction.
3. **Proof** of gasless execution is saved to `proof/` with tx hashes and explorer links.

## Why It Qualifies

- ✅ Smart contract deployed on Status Network Sepolia
- ✅ Gasless transactions (`gasPrice=0`) — proven by explorer + receipt JSON
- ✅ AI agent makes on-chain decisions autonomously
- ✅ Full proof artifacts in `proof/`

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
    AgentActionLog.sol        # Smart contract
  src/
    config.ts                 # Chain config & constants
    compile.ts                # Solidity compiler (solc)
    deploy.ts                 # Deploy script (viem, gasless)
    agent.ts                  # AI agent script (gasless actions)
  proof/
    deploy.json               # Deployment proof
    action.json               # Agent action proof
  .env.example
  package.json
  tsconfig.json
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

## Notes

- Public RPC is rate-limited (10 req/sec, 100K req/day)
- Need Karma on your address for gasless eligibility
- Explorer: https://sepoliascan.status.network
