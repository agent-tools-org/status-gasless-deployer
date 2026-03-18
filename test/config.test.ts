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

describe("config", () => {
  it("statusSepoliaChain has correct chain ID", () => {
    expect(statusSepoliaChain.id).toBe(1660990954);
  });

  it("statusSepoliaChain has correct name", () => {
    expect(statusSepoliaChain.name).toBe("Status Network Sepolia");
  });

  it("statusSepoliaChain has correct native currency", () => {
    expect(statusSepoliaChain.nativeCurrency).toEqual({
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    });
  });

  it("statusSepoliaChain has correct RPC URL", () => {
    expect(statusSepoliaChain.rpcUrls.default.http).toContain(
      "https://public.sepolia.rpc.status.network"
    );
  });

  it("statusSepoliaChain has correct block explorer", () => {
    expect(statusSepoliaChain.blockExplorers?.default.url).toBe(
      "https://sepoliascan.status.network"
    );
  });

  it("RPC_URL matches chain RPC", () => {
    expect(RPC_URL).toBe("https://public.sepolia.rpc.status.network");
  });

  it("EXPLORER_URL matches chain explorer", () => {
    expect(EXPLORER_URL).toBe("https://sepoliascan.status.network");
  });

  it("ARTIFACTS_DIR resolves to project root artifacts/", () => {
    const expected = path.resolve(__dirname, "..", "artifacts");
    expect(ARTIFACTS_DIR).toBe(expected);
  });

  it("PROOF_DIR resolves to project root proof/", () => {
    const expected = path.resolve(__dirname, "..", "proof");
    expect(PROOF_DIR).toBe(expected);
  });

  it("CONTRACTS_DIR resolves to project root contracts/", () => {
    const expected = path.resolve(__dirname, "..", "contracts");
    expect(CONTRACTS_DIR).toBe(expected);
  });
});
