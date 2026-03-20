export const DEPLOYER = "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM";

export const NETWORK = {
  // In dev, Vite proxies /v2 and /extended to localhost:3999 (avoids CORS)
  devnet: { url: "", name: "devnet" as const, nodeUrl: "http://localhost:3999" },
  testnet: { url: "https://api.testnet.hiro.so", name: "testnet" as const, nodeUrl: "https://api.testnet.hiro.so" },
  mainnet: { url: "https://api.mainnet.hiro.so", name: "mainnet" as const, nodeUrl: "https://api.mainnet.hiro.so" },
};

export const ACTIVE_NETWORK = NETWORK.devnet;

export const CONTRACTS = {
  market: `${DEPLOYER}.perp-market`,
  vault: `${DEPLOYER}.perp-vault`,
  vaultToken: `${DEPLOYER}.perp-vault-token`,
  oracle: `${DEPLOYER}.perp-oracle`,
  mockOracle: `${DEPLOYER}.mock-oracle`,
  feeManager: `${DEPLOYER}.perp-fee-manager`,
  funding: `${DEPLOYER}.perp-funding`,
  liquidation: `${DEPLOYER}.perp-liquidation`,
  insurance: `${DEPLOYER}.perp-insurance`,
  crossMargin: `${DEPLOYER}.perp-cross-margin`,
} as const;

export const APP_DETAILS = {
  name: "Perp Exchange",
  icon: "/icon.svg",
};

export const SCALE = 100_000_000n;
export const BPS_SCALE = 10_000n;
