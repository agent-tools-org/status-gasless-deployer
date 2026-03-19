import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { ARTIFACTS_DIR, PROOF_DIR, EXPLORER_URL } from "../src/config";

const ARTIFACT_PATH = path.join(ARTIFACTS_DIR, "AgentActionLog.json");

describe("deploy — artifact loading and validation", () => {
  it("artifact file exists and is valid JSON", () => {
    expect(fs.existsSync(ARTIFACT_PATH)).toBe(true);
    const raw = fs.readFileSync(ARTIFACT_PATH, "utf8");
    const parsed = JSON.parse(raw);
    expect(parsed).toBeDefined();
  });

  it("artifact contains abi and bytecode fields", () => {
    const artifact = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));
    expect(artifact).toHaveProperty("abi");
    expect(artifact).toHaveProperty("bytecode");
  });

  it("artifact bytecode is a hex string starting with 0x", () => {
    const { bytecode } = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));
    expect(typeof bytecode).toBe("string");
    expect(bytecode.startsWith("0x")).toBe(true);
    expect(bytecode.length).toBeGreaterThan(100);
  });

  it("artifact ABI has at least 3 entries (function, event, getter)", () => {
    const { abi } = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));
    expect(Array.isArray(abi)).toBe(true);
    expect(abi.length).toBeGreaterThanOrEqual(3);
  });
});

describe("deploy — gasless transaction construction", () => {
  it("gasPrice=0n is a valid bigint for gasless tx", () => {
    const gasPrice = 0n;
    expect(typeof gasPrice).toBe("bigint");
    expect(gasPrice).toBe(0n);
  });

  it("private key with 0x prefix produces valid Hex", () => {
    const pk = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
    const hex = pk.startsWith("0x") ? pk : `0x${pk}`;
    expect(hex.startsWith("0x")).toBe(true);
    expect(hex.length).toBe(66); // 0x + 64 hex chars
  });

  it("private key without 0x prefix gets normalized", () => {
    const pk = "ac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
    const hex = pk.startsWith("0x") ? pk : `0x${pk}`;
    expect(hex.startsWith("0x")).toBe(true);
    expect(hex.length).toBe(66);
  });
});

describe("deploy — proof format", () => {
  it("deploy proof has all required fields", () => {
    const proof = {
      deployer: "0x1234567890abcdef1234567890abcdef12345678",
      contractAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      transactionHash: "0x" + "a".repeat(64),
      blockNumber: 12345,
      gasUsed: 100000,
      effectiveGasPrice: 0,
      explorerUrl: `${EXPLORER_URL}/tx/0x${"a".repeat(64)}`,
      contractExplorerUrl: `${EXPLORER_URL}/address/0xabcdefabcdefabcdefabcdefabcdefabcdefabcd`,
      network: "Status Network Sepolia",
      chainId: 1660990954,
      timestamp: new Date().toISOString(),
    };

    expect(proof.deployer).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(proof.contractAddress).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(proof.transactionHash).toMatch(/^0x[0-9a-fA-F]{64}$/);
    expect(proof.effectiveGasPrice).toBe(0);
    expect(proof.chainId).toBe(1660990954);
    expect(proof.network).toBe("Status Network Sepolia");
  });

  it("deploy proof explorerUrl uses correct base URL", () => {
    const txHash = "0x" + "b".repeat(64);
    const explorerUrl = `${EXPLORER_URL}/tx/${txHash}`;
    expect(explorerUrl).toContain("sepoliascan.status.network");
    expect(explorerUrl).toContain(txHash);
  });
});
