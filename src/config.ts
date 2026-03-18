import { defineChain } from "viem";
import * as path from "path";

export const statusSepoliaChain = defineChain({
  id: 1660990954,
  name: "Status Network Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://public.sepolia.rpc.status.network"] },
  },
  blockExplorers: {
    default: {
      name: "Blockscout",
      url: "https://sepoliascan.status.network",
    },
  },
});

export const RPC_URL = "https://public.sepolia.rpc.status.network";
export const EXPLORER_URL = "https://sepoliascan.status.network";

export const ARTIFACTS_DIR = path.resolve(__dirname, "..", "artifacts");
export const PROOF_DIR = path.resolve(__dirname, "..", "proof");
export const CONTRACTS_DIR = path.resolve(__dirname, "..", "contracts");
