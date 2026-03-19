/**
 * Demo script — simulates a gasless deployment flow on Status Network Sepolia
 * without actually deploying. Shows the deployment proof format and saves output.
 *
 * Usage: npm run demo
 */

import * as fs from "fs";
import * as path from "path";
import { keccak256, toHex } from "viem";
import {
  statusSepoliaChain,
  EXPLORER_URL,
  PROOF_DIR,
  ARTIFACTS_DIR,
} from "../src/config";

function main() {
  console.log("=".repeat(60));
  console.log("  Status Gasless Deployer — Demo (Simulated)");
  console.log("=".repeat(60));
  console.log();

  // 1. Show chain configuration
  console.log("▸ Chain Configuration:");
  console.log(`  Network:    ${statusSepoliaChain.name}`);
  console.log(`  Chain ID:   ${statusSepoliaChain.id}`);
  console.log(`  RPC:        ${statusSepoliaChain.rpcUrls.default.http[0]}`);
  console.log(`  Explorer:   ${statusSepoliaChain.blockExplorers?.default.url}`);
  console.log(`  Currency:   ${statusSepoliaChain.nativeCurrency.symbol}`);
  console.log(`  Gas Price:  0 (gasless!)`);
  console.log();

  // 2. Load compiled artifact (if available)
  const artifactPath = path.join(ARTIFACTS_DIR, "AgentActionLog.json");
  let abiEntryCount = 0;
  let bytecodeLength = 0;
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    abiEntryCount = artifact.abi.length;
    bytecodeLength = artifact.bytecode.length;
    console.log("▸ Contract Artifact:");
    console.log(`  ABI entries:     ${abiEntryCount}`);
    console.log(`  Bytecode length: ${bytecodeLength} chars`);
    console.log();
  } else {
    console.log("▸ Contract Artifact: not found (run npm run compile first)");
    console.log();
  }

  // 3. Simulate deployment
  const simulatedDeployer = "0x" + "d".repeat(40);
  const simulatedContract = "0x" + "c".repeat(40);
  const simulatedTxHash = "0x" + "a".repeat(64);

  console.log("▸ Simulated Deployment:");
  console.log(`  Deployer:  ${simulatedDeployer}`);
  console.log(`  Contract:  ${simulatedContract}`);
  console.log(`  TX Hash:   ${simulatedTxHash}`);
  console.log(`  Gas Price: 0 (gasless transaction)`);
  console.log();

  // 4. Simulate agent action
  const actionContent =
    "AI agent initialized — first gasless action recorded on Status Network Sepolia";
  const contentHash = keccak256(toHex(actionContent));

  console.log("▸ Simulated Agent Action:");
  console.log(`  Type:         initialization`);
  console.log(`  Content:      ${actionContent}`);
  console.log(`  Content Hash: ${contentHash}`);
  console.log();

  // 5. Build proof objects
  const deployProof = {
    deployer: simulatedDeployer,
    contractAddress: simulatedContract,
    transactionHash: simulatedTxHash,
    blockNumber: 0,
    gasUsed: 0,
    effectiveGasPrice: 0,
    explorerUrl: `${EXPLORER_URL}/tx/${simulatedTxHash}`,
    contractExplorerUrl: `${EXPLORER_URL}/address/${simulatedContract}`,
    network: "Status Network Sepolia",
    chainId: statusSepoliaChain.id,
    timestamp: new Date().toISOString(),
    simulated: true,
  };

  const actionProof = {
    agent: simulatedDeployer,
    contractAddress: simulatedContract,
    actionType: "initialization",
    content: actionContent,
    contentHash,
    transactionHash: "0x" + "b".repeat(64),
    blockNumber: 0,
    gasUsed: 0,
    effectiveGasPrice: 0,
    explorerUrl: `${EXPLORER_URL}/tx/0x${"b".repeat(64)}`,
    network: "Status Network Sepolia",
    chainId: statusSepoliaChain.id,
    timestamp: new Date().toISOString(),
    simulated: true,
  };

  const demoOutput = {
    demo: true,
    description: "Simulated gasless deployment on Status Network Sepolia",
    chain: {
      name: statusSepoliaChain.name,
      id: statusSepoliaChain.id,
      rpc: statusSepoliaChain.rpcUrls.default.http[0],
      explorer: statusSepoliaChain.blockExplorers?.default.url,
    },
    artifact: {
      abiEntryCount,
      bytecodeLength,
    },
    deployProof,
    actionProof,
    generatedAt: new Date().toISOString(),
  };

  // 6. Show proof format
  console.log("▸ Deploy Proof Format:");
  console.log(JSON.stringify(deployProof, null, 2));
  console.log();

  console.log("▸ Action Proof Format:");
  console.log(JSON.stringify(actionProof, null, 2));
  console.log();

  // 7. Save to proof/demo.json
  if (!fs.existsSync(PROOF_DIR)) {
    fs.mkdirSync(PROOF_DIR, { recursive: true });
  }

  const outPath = path.join(PROOF_DIR, "demo.json");
  fs.writeFileSync(outPath, JSON.stringify(demoOutput, null, 2));
  console.log(`Demo output saved to ${outPath}`);

  console.log();
  console.log("─".repeat(60));
  console.log("  Key takeaway: gasPrice=0 means ZERO gas fees on Status Network.");
  console.log("  AI agents can deploy & interact on-chain at no cost.");
  console.log("─".repeat(60));
}

main();
