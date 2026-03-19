import * as fs from "fs";
import * as path from "path";
import { createPublicClient, http, type Hex } from "viem";
import { statusSepoliaChain, PROOF_DIR } from "../src/config";

interface DeployProof {
  deployer: string;
  contractAddress: string;
  transactionHash: string;
  blockNumber: number;
  gasUsed: number;
  effectiveGasPrice: number;
  explorerUrl: string;
  contractExplorerUrl: string;
  network: string;
  chainId: number;
  timestamp: string;
}

interface ActionProof {
  agent: string;
  contractAddress: string;
  actionType: string;
  content: string;
  contentHash: string;
  transactionHash: string;
  blockNumber: number;
  gasUsed: number;
  effectiveGasPrice: number;
  explorerUrl: string;
  network: string;
  chainId: number;
  timestamp: string;
}

interface VerificationResult {
  contractVerified: boolean;
  deployTxConfirmed: boolean;
  actionTxConfirmed: boolean;
  blockNumbers: {
    deploy: number;
    action: number;
  };
  contractAddress: string;
  deployTxHash: string;
  actionTxHash: string;
  verifiedAt: string;
}

async function main() {
  console.log("=".repeat(60));
  console.log("  Status Gasless Deployer — On-Chain Verification");
  console.log("=".repeat(60));
  console.log();

  // Read proof files
  const deployPath = path.join(PROOF_DIR, "deploy.json");
  const actionPath = path.join(PROOF_DIR, "action.json");

  if (!fs.existsSync(deployPath)) {
    console.error("❌ proof/deploy.json not found. Run: npm run deploy");
    process.exit(1);
  }
  if (!fs.existsSync(actionPath)) {
    console.error("❌ proof/action.json not found. Run: npm run agent");
    process.exit(1);
  }

  const deployProof: DeployProof = JSON.parse(fs.readFileSync(deployPath, "utf8"));
  const actionProof: ActionProof = JSON.parse(fs.readFileSync(actionPath, "utf8"));

  console.log(`Contract:  ${deployProof.contractAddress}`);
  console.log(`Deploy TX: ${deployProof.transactionHash}`);
  console.log(`Action TX: ${actionProof.transactionHash}`);
  console.log();

  const client = createPublicClient({
    chain: statusSepoliaChain,
    transport: http(),
  });

  // 1. Verify deploy transaction
  console.log("▸ Checking deploy transaction...");
  let deployTxConfirmed = false;
  let deployBlockNumber = 0;
  try {
    const receipt = await client.getTransactionReceipt({
      hash: deployProof.transactionHash as Hex,
    });
    deployTxConfirmed = receipt.status === "success";
    deployBlockNumber = Number(receipt.blockNumber);
    console.log(`  Status: ${receipt.status}`);
    console.log(`  Block:  ${deployBlockNumber}`);
    console.log(`  Gas used: ${receipt.gasUsed} (effectiveGasPrice: ${receipt.effectiveGasPrice})`);
  } catch (err) {
    console.error(`  ❌ Failed to fetch deploy tx receipt: ${err}`);
  }

  // 2. Verify action transaction
  console.log("▸ Checking action transaction...");
  let actionTxConfirmed = false;
  let actionBlockNumber = 0;
  try {
    const receipt = await client.getTransactionReceipt({
      hash: actionProof.transactionHash as Hex,
    });
    actionTxConfirmed = receipt.status === "success";
    actionBlockNumber = Number(receipt.blockNumber);
    console.log(`  Status: ${receipt.status}`);
    console.log(`  Block:  ${actionBlockNumber}`);
    console.log(`  Gas used: ${receipt.gasUsed} (effectiveGasPrice: ${receipt.effectiveGasPrice})`);
  } catch (err) {
    console.error(`  ❌ Failed to fetch action tx receipt: ${err}`);
  }

  // 3. Verify contract code exists
  console.log("▸ Checking contract bytecode...");
  let contractVerified = false;
  try {
    const code = await client.getCode({
      address: deployProof.contractAddress as Hex,
    });
    contractVerified = !!code && code !== "0x";
    console.log(`  Bytecode present: ${contractVerified} (${code ? code.length : 0} chars)`);
  } catch (err) {
    console.error(`  ❌ Failed to fetch contract code: ${err}`);
  }

  // Print summary
  console.log();
  console.log("─".repeat(60));
  console.log("  VERIFICATION REPORT");
  console.log("─".repeat(60));
  console.log(`  Contract verified:    ${contractVerified ? "✅ YES" : "❌ NO"}`);
  console.log(`  Deploy TX confirmed:  ${deployTxConfirmed ? "✅ YES" : "❌ NO"}`);
  console.log(`  Action TX confirmed:  ${actionTxConfirmed ? "✅ YES" : "❌ NO"}`);
  console.log(`  Deploy block:         ${deployBlockNumber}`);
  console.log(`  Action block:         ${actionBlockNumber}`);
  console.log("─".repeat(60));

  const allPassed = contractVerified && deployTxConfirmed && actionTxConfirmed;
  console.log(`  Overall: ${allPassed ? "✅ ALL CHECKS PASSED" : "❌ SOME CHECKS FAILED"}`);
  console.log();

  // Save verification result
  const result: VerificationResult = {
    contractVerified,
    deployTxConfirmed,
    actionTxConfirmed,
    blockNumbers: {
      deploy: deployBlockNumber,
      action: actionBlockNumber,
    },
    contractAddress: deployProof.contractAddress,
    deployTxHash: deployProof.transactionHash,
    actionTxHash: actionProof.transactionHash,
    verifiedAt: new Date().toISOString(),
  };

  const outPath = path.join(PROOF_DIR, "verification.json");
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(`Verification saved to ${outPath}`);

  if (!allPassed) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
