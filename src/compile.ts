import * as fs from "fs";
import * as path from "path";
import { ARTIFACTS_DIR, CONTRACTS_DIR } from "./config";

// solc must be required (no ESM default export)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const solc = require("solc");

function compile() {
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

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  if (output.errors) {
    const severe = output.errors.filter(
      (e: { severity: string }) => e.severity === "error"
    );
    if (severe.length > 0) {
      console.error("Compilation errors:");
      severe.forEach((e: { formattedMessage: string }) =>
        console.error(e.formattedMessage)
      );
      process.exit(1);
    }
  }

  const contract = output.contracts[solFile]["AgentActionLog"];
  const abi = contract.abi;
  const bytecode = "0x" + contract.evm.bytecode.object;

  if (!fs.existsSync(ARTIFACTS_DIR)) {
    fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  }

  const artifact = { abi, bytecode };
  const outPath = path.join(ARTIFACTS_DIR, "AgentActionLog.json");
  fs.writeFileSync(outPath, JSON.stringify(artifact, null, 2));
  console.log(`Compiled AgentActionLog → ${outPath}`);
}

compile();
