import { describe, it, expect } from "vitest";
import * as path from "path";
import {
  statusSepoliaChain,
  RPC_URL,
  EXPLORER_URL,
  ARTIFACTS_DIR,
  PROOF_DIR,
  CONTRACTS_DIR,
} from "../src/config";

describe("chain — configuration validation", () => {
  it("chain ID is a positive integer", () => {
    expect(Number.isInteger(statusSepoliaChain.id)).toBe(true);
    expect(statusSepoliaChain.id).toBeGreaterThan(0);
  });

  it("RPC URL uses HTTPS protocol", () => {
    expect(RPC_URL.startsWith("https://")).toBe(true);
  });

  it("explorer URL uses HTTPS protocol", () => {
    expect(EXPLORER_URL.startsWith("https://")).toBe(true);
  });

  it("chain has exactly one default HTTP RPC endpoint", () => {
    const endpoints = statusSepoliaChain.rpcUrls.default.http;
    expect(Array.isArray(endpoints)).toBe(true);
    expect(endpoints).toHaveLength(1);
  });

  it("native currency has 18 decimals (standard ETH)", () => {
    expect(statusSepoliaChain.nativeCurrency.decimals).toBe(18);
  });

  it("block explorer has a name", () => {
    expect(statusSepoliaChain.blockExplorers?.default.name).toBeTruthy();
    expect(typeof statusSepoliaChain.blockExplorers?.default.name).toBe("string");
  });
});

describe("chain — directory paths", () => {
  it("all directory paths are absolute", () => {
    expect(path.isAbsolute(ARTIFACTS_DIR)).toBe(true);
    expect(path.isAbsolute(PROOF_DIR)).toBe(true);
    expect(path.isAbsolute(CONTRACTS_DIR)).toBe(true);
  });

  it("directory paths do not contain trailing slashes", () => {
    expect(ARTIFACTS_DIR.endsWith("/")).toBe(false);
    expect(PROOF_DIR.endsWith("/")).toBe(false);
    expect(CONTRACTS_DIR.endsWith("/")).toBe(false);
  });
});
