import "dotenv/config";
import * as fs from "fs";
import * as path from "path";
import {
  createWalletClient,
  createPublicClient,
  http,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { statusSepoliaChain, EXPLORER_URL, PROOF_DIR } from "./config";

async function main() {
  const pk = process.env.PRIVATE_KEY;
  if (!pk) {
    console.error("Set PRIVATE_KEY in .env");
    process.exit(1);
  }

  const privateKey: Hex = pk.startsWith("0x") ? (pk as Hex) : (`0x${pk}` as Hex);
  const account = privateKeyToAccount(privateKey);
  console.log(`Deployer: ${account.address}`);

  // Load compiled artifact
  const artifactPath = path.resolve(__dirname, "..", "artifacts", "AgentActionLog.json");
  if (!fs.existsSync(artifactPath)) {
    console.error("Artifact not found. Run: npm run compile");
    process.exit(1);
  }
  const { abi, bytecode } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const walletClient = createWalletClient({
    account,
    chain: statusSepoliaChain,
    transport: http(),
  });

  const publicClient = createPublicClient({
    chain: statusSepoliaChain,
    transport: http(),
  });

  console.log("Deploying AgentActionLog to Status Network Sepolia...");

  // Deploy with gasless params
  const txHash = await walletClient.deployContract({
    abi,
    bytecode: bytecode as Hex,
    gasPrice: 0n,
  });

  console.log(`Deploy tx: ${txHash}`);
  console.log("Waiting for confirmation...");

  const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
  const contractAddress = receipt.contractAddress;
  console.log(`Contract deployed at: ${contractAddress}`);
  console.log(`Explorer: ${EXPLORER_URL}/tx/${txHash}`);

  // Save proof
  if (!fs.existsSync(PROOF_DIR)) {
    fs.mkdirSync(PROOF_DIR, { recursive: true });
  }

  const proof = {
    deployer: account.address,
    contractAddress,
    transactionHash: txHash,
    blockNumber: Number(receipt.blockNumber),
    gasUsed: Number(receipt.gasUsed),
    effectiveGasPrice: Number(receipt.effectiveGasPrice),
    explorerUrl: `${EXPLORER_URL}/tx/${txHash}`,
    contractExplorerUrl: `${EXPLORER_URL}/address/${contractAddress}`,
    network: "Status Network Sepolia",
    chainId: 1660990954,
    timestamp: new Date().toISOString(),
  };

  const proofPath = path.join(PROOF_DIR, "deploy.json");
  fs.writeFileSync(proofPath, JSON.stringify(proof, null, 2));
  console.log(`Proof saved to ${proofPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
