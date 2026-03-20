import {
  makeContractCall,
  broadcastTransaction,
  type SignedContractCallOptions,
  type ClarityValue,
  PostConditionMode,
  fetchCallReadOnlyFunction,
} from "@stacks/transactions";
import { STACKS_TESTNET, type StacksNetwork } from "@stacks/network";
import { generateWallet } from "@stacks/wallet-sdk";
import { ACTIVE_NETWORK, DEPLOYER } from "./constants";

// SDK calls need the full node URL (not proxied)
const NODE_URL = ACTIVE_NETWORK.nodeUrl;

// Browser fetch calls use proxied URL (empty = relative, goes through Vite proxy)
const API_URL = ACTIVE_NETWORK.url;

// Network config for @stacks/transactions SDK
export const DEVNET_NETWORK: StacksNetwork = {
  ...STACKS_TESTNET,
  client: { baseUrl: NODE_URL },
};

// Sign + broadcast a contract call using a devnet mnemonic
export async function devnetContractCall(opts: {
  mnemonic: string;
  contractName: string;
  functionName: string;
  functionArgs: ClarityValue[];
  postConditionMode?: PostConditionMode;
  fee?: number;
}) {
  const wallet = await generateWallet({
    secretKey: opts.mnemonic,
    password: "password",
  });

  const txOptions: SignedContractCallOptions = {
    contractAddress: DEPLOYER,
    contractName: opts.contractName,
    functionName: opts.functionName,
    functionArgs: opts.functionArgs,
    network: DEVNET_NETWORK,
    senderKey: wallet.accounts[0].stxPrivateKey,
    postConditionMode: opts.postConditionMode ?? PostConditionMode.Allow,
    fee: opts.fee ?? 10000,
  };

  const transaction = await makeContractCall(txOptions);
  const response = await broadcastTransaction({
    transaction,
    network: DEVNET_NETWORK,
  });

  if ("error" in response) {
    throw new Error(response.error || "Transaction broadcast failed");
  }

  return { txid: response.txid };
}

// Read-only contract call (no signing needed)
export async function readOnlyCall(opts: {
  contractName: string;
  functionName: string;
  functionArgs: ClarityValue[];
  senderAddress?: string;
}) {
  return fetchCallReadOnlyFunction({
    contractAddress: DEPLOYER,
    contractName: opts.contractName,
    functionName: opts.functionName,
    functionArgs: opts.functionArgs,
    senderAddress: opts.senderAddress ?? DEPLOYER,
    network: DEVNET_NETWORK,
  });
}

// Wait for a transaction to confirm (poll via proxied API)
export async function waitForTx(
  txid: string,
  maxAttempts = 30,
  intervalMs = 2000
): Promise<"success" | "abort_by_response" | "pending"> {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`${API_URL}/extended/v1/tx/${txid}`);
      const data = await res.json();
      if (data.tx_status === "success") return "success";
      if (data.tx_status === "abort_by_response") return "abort_by_response";
    } catch {
      // API not ready yet
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return "pending";
}
