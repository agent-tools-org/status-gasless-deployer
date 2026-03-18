import "dotenv/config";
import * as fs from "fs";
import * as path from "path";
import {
  createWalletClient,
  createPublicClient,
  http,
  keccak256,
  toHex,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { statusSepoliaChain, EXPLORER_URL, PROOF_DIR } from "./config";

// Minimal agent decision logic
function agentDecide(actionCount: number): { actionType: string; content: string } {
  if (actionCount === 0) {
    return {
      actionType: "initialization",
      content: "AI agent initialized — first gasless action recorded on Status Network Sepolia",
    };
  }
  // Rotate through action types to show variety
  const actions = [
    { actionType: "market_check", content: "Agent performed routine market status check" },
    { actionType: "price_alert", content: "Agent detected price movement and logged alert" },
    { actionType: "status_update", content: "Agent posted periodic status update on-chain" },
    { actionType: "health_check", content: "Agent verified system health and logged result" },
  ];
  return actions[actionCount % actions.length];
}

async function main() {
  const pk = process.env.PRIVATE_KEY;
  if (!pk) {
    console.error("Set PRIVATE_KEY in .env");
    process.exit(1);
  }

  // Load deploy proof to get contract address
  const deployProofPath = path.join(PROOF_DIR, "deploy.json");
  if (!fs.existsSync(deployProofPath)) {
    console.error("deploy.json not found. Run: npm run deploy");
    process.exit(1);
  }
  const deployProof = JSON.parse(fs.readFileSync(deployProofPath, "utf8"));
  const contractAddress = deployProof.contractAddress as Hex;

  // Load ABI from artifact
  const artifactPath = path.resolve(__dirname, "..", "artifacts", "AgentActionLog.json");
  if (!fs.existsSync(artifactPath)) {
    console.error("Artifact not found. Run: npm run compile");
    process.exit(1);
  }
  const { abi } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const privateKey: Hex = pk.startsWith("0x") ? (pk as Hex) : (`0x${pk}` as Hex);
  const account = privateKeyToAccount(privateKey);
  console.log(`Agent wallet: ${account.address}`);
  console.log(`Contract: ${contractAddress}`);

  const walletClient = createWalletClient({
    account,
    chain: statusSepoliaChain,
    transport: http(),
  });

  const publicClient = createPublicClient({
    chain: statusSepoliaChain,
    transport: http(),
  });

  // Read current action count
  const actionCount = await publicClient.readContract({
    address: contractAddress,
    abi,
    functionName: "actionCount",
  }) as bigint;

  console.log(`Current action count: ${actionCount}`);

  // Agent decides what to do
  const decision = agentDecide(Number(actionCount));
  console.log(`Agent decision: [${decision.actionType}] ${decision.content}`);

  // Compute content hash
  const contentHash = keccak256(toHex(decision.content));

  // Send gasless transaction
  console.log("Sending gasless transaction...");
  const txHash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: "recordAction",
    args: [decision.actionType, decision.content, contentHash],
    gasPrice: 0n,
  });

  console.log(`Action tx: ${txHash}`);
  console.log("Waiting for confirmation...");

  const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
  console.log(`Confirmed in block ${receipt.blockNumber}`);
  console.log(`Explorer: ${EXPLORER_URL}/tx/${txHash}`);

  // Save proof
  if (!fs.existsSync(PROOF_DIR)) {
    fs.mkdirSync(PROOF_DIR, { recursive: true });
  }

  const actionProof = {
    agent: account.address,
    contractAddress,
    actionType: decision.actionType,
    content: decision.content,
    contentHash,
    transactionHash: txHash,
    blockNumber: Number(receipt.blockNumber),
    gasUsed: Number(receipt.gasUsed),
    effectiveGasPrice: Number(receipt.effectiveGasPrice),
    explorerUrl: `${EXPLORER_URL}/tx/${txHash}`,
    network: "Status Network Sepolia",
    chainId: 1660990954,
    timestamp: new Date().toISOString(),
  };

  const proofPath = path.join(PROOF_DIR, "action.json");
  fs.writeFileSync(proofPath, JSON.stringify(actionProof, null, 2));
  console.log(`Proof saved to ${proofPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
