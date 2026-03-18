import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

// Use solc directly to compile the contract in-test, mirroring src/compile.ts logic
const solc = require("solc");

const CONTRACTS_DIR = path.resolve(__dirname, "..", "contracts");

function compileContract() {
  const solFile = "AgentActionLog.sol";
  const solPath = path.join(CONTRACTS_DIR, solFile);
  const source = fs.readFileSync(solPath, "utf8");

  const input = {
    language: "Solidity",
    sources: {
      [solFile]: { content: source },
    },
    settings: {
      evmVersion: "paris",
      outputSelection: {
        "*": {
          "*": ["abi", "evm.bytecode.object"],
        },
      },
    },
  };

  return JSON.parse(solc.compile(JSON.stringify(input)));
}

describe("compile", () => {
  const output = compileContract();

  it("compiles without errors", () => {
    const errors = (output.errors || []).filter(
      (e: { severity: string }) => e.severity === "error"
    );
    expect(errors).toHaveLength(0);
  });

  it("produces AgentActionLog contract output", () => {
    expect(output.contracts["AgentActionLog.sol"]).toBeDefined();
    expect(output.contracts["AgentActionLog.sol"]["AgentActionLog"]).toBeDefined();
  });

  it("produces a valid ABI array", () => {
    const abi = output.contracts["AgentActionLog.sol"]["AgentActionLog"].abi;
    expect(Array.isArray(abi)).toBe(true);
    expect(abi.length).toBeGreaterThan(0);
  });

  it("ABI contains recordAction function", () => {
    const abi = output.contracts["AgentActionLog.sol"]["AgentActionLog"].abi;
    const recordAction = abi.find(
      (entry: { type: string; name?: string }) =>
        entry.type === "function" && entry.name === "recordAction"
    );
    expect(recordAction).toBeDefined();
    expect(recordAction.inputs).toHaveLength(3);
  });

  it("ABI contains ActionRecorded event", () => {
    const abi = output.contracts["AgentActionLog.sol"]["AgentActionLog"].abi;
    const event = abi.find(
      (entry: { type: string; name?: string }) =>
        entry.type === "event" && entry.name === "ActionRecorded"
    );
    expect(event).toBeDefined();
  });

  it("ABI contains actionCount and latestAction getters", () => {
    const abi = output.contracts["AgentActionLog.sol"]["AgentActionLog"].abi;
    const actionCount = abi.find(
      (entry: { type: string; name?: string }) =>
        entry.type === "function" && entry.name === "actionCount"
    );
    const latestAction = abi.find(
      (entry: { type: string; name?: string }) =>
        entry.type === "function" && entry.name === "latestAction"
    );
    expect(actionCount).toBeDefined();
    expect(latestAction).toBeDefined();
  });

  it("produces non-empty bytecode", () => {
    const bytecode =
      output.contracts["AgentActionLog.sol"]["AgentActionLog"].evm.bytecode.object;
    expect(typeof bytecode).toBe("string");
    expect(bytecode.length).toBeGreaterThan(0);
  });
});
