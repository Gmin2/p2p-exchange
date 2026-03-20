import { Cl, cvToValue } from "@stacks/transactions";
import { devnetContractCall, waitForTx, readOnlyCall } from "./contract-utils";
import { DEVNET_WALLETS } from "./devnet-wallets";
import { ACTIVE_NETWORK, DEPLOYER } from "./constants";

const deployer = DEVNET_WALLETS[0];

// Wait until the stacks node has our contracts deployed
async function waitForContracts(
  log: (msg: string) => void,
  maxAttempts = 60,
  intervalMs = 3000
): Promise<boolean> {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(
        `${ACTIVE_NETWORK.url}/v2/contracts/interface/${DEPLOYER}/perp-market`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.functions && data.functions.length > 0) return true;
      }
    } catch {
      // node not ready yet
    }
    if (i % 5 === 0) log(`Waiting for contracts to deploy... (attempt ${i + 1})`);
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return false;
}

// Check if market 1 already exists (meaning init already ran)
async function isInitialized(): Promise<boolean> {
  try {
    const result = await readOnlyCall({
      contractName: "perp-market",
      functionName: "get-market-config",
      functionArgs: [Cl.uint(1)],
    });
    const val = cvToValue(result);
    // If market config exists (not none), we're initialized
    return val !== null && val !== undefined && val !== "none";
  } catch {
    return false;
  }
}

let initPromise: Promise<boolean> | null = null;

export async function initDevnet(
  onStatus?: (msg: string) => void
): Promise<boolean> {
  // Deduplicate concurrent calls (React StrictMode fires useEffect twice)
  if (initPromise) return initPromise;
  initPromise = doInit(onStatus);
  const result = await initPromise;
  initPromise = null;
  return result;
}

async function doInit(onStatus?: (msg: string) => void): Promise<boolean> {
  const log = onStatus ?? console.log;

  // Wait for contracts to be deployed on-chain
  log("Waiting for devnet contracts...");
  const ready = await waitForContracts(log);
  if (!ready) {
    log("Devnet contracts not found. Is clarinet devnet running?");
    return false;
  }
  log("Contracts deployed on devnet.");

  // Check if already initialized
  const initialized = await isInitialized();
  if (initialized) {
    log("Devnet already initialized.");
    return true;
  }

  log("Initializing devnet contracts...");

  try {
    // 1. Authorize vault as LP token minter
    log("1/6 Authorizing vault as LP minter...");
    const tx1 = await devnetContractCall({
      mnemonic: deployer.mnemonic,
      contractName: "perp-vault-token",
      functionName: "set-authorized-minter",
      functionArgs: [Cl.principal(`${DEPLOYER}.perp-vault`), Cl.bool(true)],
    });
    await waitForTx(tx1.txid);

    // 2. Authorize market on vault
    log("2/6 Authorizing market on vault...");
    const tx2 = await devnetContractCall({
      mnemonic: deployer.mnemonic,
      contractName: "perp-vault",
      functionName: "set-authorized-contract",
      functionArgs: [Cl.principal(`${DEPLOYER}.perp-market`), Cl.bool(true)],
    });
    await waitForTx(tx2.txid);

    // 3. Authorize liquidation on vault
    log("3/6 Authorizing liquidation on vault...");
    const tx3 = await devnetContractCall({
      mnemonic: deployer.mnemonic,
      contractName: "perp-vault",
      functionName: "set-authorized-contract",
      functionArgs: [Cl.principal(`${DEPLOYER}.perp-liquidation`), Cl.bool(true)],
    });
    await waitForTx(tx3.txid);

    // 4. Authorize liquidation on market (force-close)
    log("4/6 Authorizing liquidation on market...");
    const tx4 = await devnetContractCall({
      mnemonic: deployer.mnemonic,
      contractName: "perp-market",
      functionName: "set-authorized-contract",
      functionArgs: [Cl.principal(`${DEPLOYER}.perp-liquidation`), Cl.bool(true)],
    });
    await waitForTx(tx4.txid);

    // 5. Authorize funding on market
    log("5/6 Authorizing funding on market...");
    const tx5 = await devnetContractCall({
      mnemonic: deployer.mnemonic,
      contractName: "perp-market",
      functionName: "set-authorized-contract",
      functionArgs: [Cl.principal(`${DEPLOYER}.perp-funding`), Cl.bool(true)],
    });
    await waitForTx(tx5.txid);

    // 6. Add BTC-USD market
    log("6/7 Adding BTC-USD market...");
    const tx6 = await devnetContractCall({
      mnemonic: deployer.mnemonic,
      contractName: "perp-market",
      functionName: "add-market",
      functionArgs: [
        Cl.uint(1),
        Cl.uint(500_000_000_000_000n),
        Cl.uint(500_000_000_000_000n),
        Cl.uint(5_000_000_000n),
      ],
    });
    await waitForTx(tx6.txid);

    // 7. Seed vault with liquidity (deployer deposits 10M STX)
    log("7/7 Seeding vault with 10,000,000 STX liquidity...");
    const tx7 = await devnetContractCall({
      mnemonic: deployer.mnemonic,
      contractName: "perp-vault",
      functionName: "deposit",
      functionArgs: [Cl.uint(10_000_000_000_000n)], // 10M STX in microSTX
    });
    await waitForTx(tx7.txid);

    log("Devnet initialization complete! Vault seeded with 10M STX.");
    return true;
  } catch (e) {
    log(`Initialization failed: ${e instanceof Error ? e.message : "unknown error"}`);
    return false;
  }
}
