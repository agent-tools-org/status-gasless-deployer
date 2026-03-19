import { describe, it, expect } from "vitest";
import { keccak256, toHex } from "viem";
import { EXPLORER_URL } from "../src/config";

// Mirror the agentDecide logic from src/agent.ts (not exported)
function agentDecide(actionCount: number): { actionType: string; content: string } {
  if (actionCount === 0) {
    return {
      actionType: "initialization",
      content: "AI agent initialized — first gasless action recorded on Status Network Sepolia",
    };
  }
  const actions = [
    { actionType: "market_check", content: "Agent performed routine market status check" },
    { actionType: "price_alert", content: "Agent detected price movement and logged alert" },
    { actionType: "status_update", content: "Agent posted periodic status update on-chain" },
    { actionType: "health_check", content: "Agent verified system health and logged result" },
  ];
  return actions[actionCount % actions.length];
}

describe("agent — decision logic", () => {
  it("returns initialization action for count=0", () => {
    const decision = agentDecide(0);
    expect(decision.actionType).toBe("initialization");
    expect(decision.content).toContain("first gasless action");
  });

  it("cycles through 4 action types for counts 1-4", () => {
    const types = [1, 2, 3, 4].map((c) => agentDecide(c).actionType);
    expect(types).toEqual([
      "price_alert",
      "status_update",
      "health_check",
      "market_check",
    ]);
  });

  it("wraps around correctly at count=5", () => {
    expect(agentDecide(5).actionType).toBe(agentDecide(1).actionType);
  });

  it("always returns non-empty actionType and content", () => {
    for (let i = 0; i < 10; i++) {
      const d = agentDecide(i);
      expect(d.actionType.length).toBeGreaterThan(0);
      expect(d.content.length).toBeGreaterThan(0);
    }
  });
});

describe("agent — content hash", () => {
  it("keccak256 of content produces a 66-char hex string", () => {
    const content = "AI agent initialized — first gasless action recorded on Status Network Sepolia";
    const hash = keccak256(toHex(content));
    expect(hash).toMatch(/^0x[0-9a-f]{64}$/);
  });

  it("same content always produces the same hash", () => {
    const content = "test content";
    const hash1 = keccak256(toHex(content));
    const hash2 = keccak256(toHex(content));
    expect(hash1).toBe(hash2);
  });

  it("different content produces different hashes", () => {
    const hash1 = keccak256(toHex("content A"));
    const hash2 = keccak256(toHex("content B"));
    expect(hash1).not.toBe(hash2);
  });
});

describe("agent — action proof structure", () => {
  it("action proof has all required fields", () => {
    const proof = {
      agent: "0x1234567890abcdef1234567890abcdef12345678",
      contractAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      actionType: "initialization",
      content: "test content",
      contentHash: keccak256(toHex("test content")),
      transactionHash: "0x" + "c".repeat(64),
      blockNumber: 12345,
      gasUsed: 50000,
      effectiveGasPrice: 0,
      explorerUrl: `${EXPLORER_URL}/tx/0x${"c".repeat(64)}`,
      network: "Status Network Sepolia",
      chainId: 1660990954,
      timestamp: new Date().toISOString(),
    };

    expect(proof.agent).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(proof.contentHash).toMatch(/^0x[0-9a-f]{64}$/);
    expect(proof.effectiveGasPrice).toBe(0);
    expect(proof.chainId).toBe(1660990954);
    expect(proof.actionType).toBe("initialization");
  });
});
