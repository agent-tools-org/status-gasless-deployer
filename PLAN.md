# Status Gasless Deployer Plan

Goal: qualify for the Status Network hackathon track with the smallest possible build in about half a day.

## 1. Status Network Sepolia connection details

- Network: Status Network Testnet / Status Network Sepolia
- RPC URL: `https://public.sepolia.rpc.status.network`
- Chain ID: `1660990954` (`0x6300b5ea`)
- Currency: `ETH`
- Explorer: `https://sepoliascan.status.network`
- Bridge: `https://bridge.status.network`
- Faucet: `https://faucet.status.network`

Practical note: the public RPC is enough for a hackathon demo. Official docs list a rate limit of 10 RPS / 100,000 requests per day per IP.

## 2. How gasless transactions work on Status Network

- Status positions the network as a natively gasless L2.
- The anti-spam mechanism is RLN (Rate Limiting Nullifier), not normal fee-market gas pricing.
- Docs describe free transaction throughput as tied to Karma / RLN membership tiers.
- For the demo, the important judge-facing artifact is a transaction hash whose explorer page shows a zero-fee transaction path.

Execution plan for proof:

1. Deploy the contract normally if needed.
2. Perform one contract write from the agent wallet on Status Sepolia.
3. Save the tx hash.
4. Capture:
   - explorer URL
   - tx hash
   - screenshot showing zero-fee / zero gas-price fields if displayed
   - raw `eth_getTransactionByHash` and `eth_getTransactionReceipt` JSON in the repo under `proof/`

Important caveat: Status docs are slightly inconsistent across older pages, so do not rely on old "gas paid in ETH" tutorial wording. Treat the current gasless docs and the actual explorer/RPC output as the source of truth for the submission proof.

## 3. Smart contract to deploy

Use a very small contract that is actually relevant to an AI agent:

### `AgentActionLog`

Purpose: an AI agent writes a short onchain record of what decision it made.

Minimal interface:

- `recordAction(string actionType, string content, bytes32 contentHash)`
- `latestAction() view returns (...)`
- event `ActionRecorded(address actor, string actionType, string content, bytes32 contentHash, uint256 timestamp)`

Why this contract:

- trivial to write and deploy
- obvious AI-agent connection
- easy to trigger at least one gasless write transaction
- easy for judges to understand from explorer logs alone

Example action:

- `actionType = "status-update"`
- `content = "AI agent deployed contract and recorded the first gasless action on Status Sepolia"`
- `contentHash = keccak256(content)`

## 4. Agent component design

Keep the agent extremely small. It only needs to prove "AI agent performs onchain actions".

Flow:

1. Read a local prompt file or CLI input.
2. Ask the model to choose whether to post an onchain update.
3. If yes, generate a short message.
4. Call `recordAction(...)` on the deployed contract.
5. Save the returned tx hash to `proof/tx-hash.txt`.

Agent decision policy:

- If no previous action exists, post an initialization message.
- If the latest action is older than N minutes, post a new status update.
- Otherwise do nothing.

This is enough to count as an agent making a simple onchain decision instead of blindly sending a transaction.

## 5. Transaction proof collection

Store everything needed for submission under `proof/`:

- `deployment.txt`
  - deployer address
  - contract address
  - deployment tx hash
- `gasless-action.txt`
  - agent wallet address
  - function called
  - gasless tx hash
  - explorer URL
- `tx.json`
  - output of `eth_getTransactionByHash`
- `receipt.json`
  - output of `eth_getTransactionReceipt`
- `explorer-screenshot.png`
  - the explorer page for the gasless transaction

If the explorer clearly shows fee `0`, that plus the tx hash is the cleanest judge proof.

## 6. Tech stack

Use the smallest all-TypeScript stack:

- Solidity `0.8.24`
- Hardhat for compile + deploy + verify
- `viem` for contract interaction and raw RPC calls
- OpenAI SDK for the agent decision step
- `dotenv` for keys and config

Why this stack:

- one language for scripts and agent
- fast to wire
- easy to dump raw tx proof JSON
- aligns with Status docs and common hackathon workflows

## 7. File structure

```text
status-gasless-deployer/
  contracts/
    AgentActionLog.sol
  scripts/
    deploy.ts
    run-agent.ts
    collect-proof.ts
  proof/
    deployment.txt
    gasless-action.txt
    tx.json
    receipt.json
  .env.example
  hardhat.config.ts
  package.json
  README.md
```

## 8. Build order

Half-day target means no extras.

1. Initialize Hardhat TS project.
2. Add Status Sepolia network config.
3. Write `AgentActionLog.sol`.
4. Write `deploy.ts` and deploy.
5. Verify contract on `sepoliascan.status.network` if time permits.
6. Write `run-agent.ts`:
   - read latest state
   - ask model for action text
   - send transaction
7. Write `collect-proof.ts` to dump tx/receipt JSON from RPC.
8. Capture explorer screenshot.
9. Finish README with exact commands and final tx hash.

Cut list if time gets tight:

- skip frontend
- skip fancy memory/state
- skip multiple agent actions
- skip video and use README only

## 9. README outline

```md
# Status Gasless Deployer

## What it does
Deploys a simple smart contract to Status Network Sepolia and uses an AI agent to submit an onchain action as a gasless transaction.

## Why it qualifies
- smart contract deployed on Status Network Sepolia
- includes at least one gasless transaction with tx hash proof
- includes an AI agent that decides whether to post onchain

## Network
- RPC
- Chain ID
- Explorer

## Setup
- install
- env vars
- fund / faucet notes

## Run
- deploy contract
- run agent
- collect proof

## Proof
- contract address
- deployment tx hash
- gasless tx hash
- explorer links
- screenshots

## Repo structure

## Notes / caveats
- public RPC limits
- use explorer and receipt JSON as submission evidence
```

## Recommended demo path

- Deploy `AgentActionLog`
- Run the AI agent once
- Show the explorer page for the contract
- Show the explorer page for the gasless tx
- Show the README with both hashes

That is enough for a qualifying submission. Do not build more than this.

## Sources

- Status docs home: https://docs.status.network/
- Network details: https://docs.status.network/general-info/network-details/
- Add network: https://docs.status.network/general-info/add-status-network
- RPC docs: https://docs.status.network/tools/rpc
- Gasless docs: https://docs.status.network/general-info/gasless-transactions
- Explorer docs: https://docs.status.network/tools/block-explorers/
- Faucet docs: https://docs.status.network/tools/testnet-faucets
- Scaffold / deploy docs: https://docs.status.network/tutorials/deploying-contracts/using-se2
