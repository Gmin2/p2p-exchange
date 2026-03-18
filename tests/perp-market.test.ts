import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const SCALE = 100_000_000n;
const BTC_PRICE = 5_000_000_000_000n; // $50,000 in 8-dec

// Setup: authorize contracts, add market, seed vault with liquidity
function fullSetup() {
  const vaultAddr = `${deployer}.perp-vault`;
  const marketAddr = `${deployer}.perp-market`;

  // Authorize vault as minter on vault-token
  simnet.callPublicFn(
    "perp-vault-token", "set-authorized-minter",
    [Cl.principal(vaultAddr), Cl.bool(true)], deployer
  );
  // Authorize market on vault
  simnet.callPublicFn(
    "perp-vault", "set-authorized-contract",
    [Cl.principal(marketAddr), Cl.bool(true)], deployer
  );
  // Add BTC market (id=1): max OI 100 BTC ($5M), max 50x leverage
  simnet.callPublicFn(
    "perp-market", "add-market",
    [Cl.uint(1), Cl.uint(500_000_000_000_000n), Cl.uint(500_000_000_000_000n), Cl.uint(50n * SCALE)],
    deployer
  );
  // Seed vault with liquidity (deployer deposits 10M microSTX)
  simnet.callPublicFn("perp-vault", "deposit", [Cl.uint(10_000_000_000_000n)], deployer);
}

describe("perp-market", () => {
  it("add-market: deployer can add market", () => {
    const { result } = simnet.callPublicFn(
      "perp-market", "add-market",
      [Cl.uint(1), Cl.uint(1000n * SCALE), Cl.uint(1000n * SCALE), Cl.uint(50n * SCALE)],
      deployer
    );
    expect(result).toBeOk(Cl.bool(true));
  });

  it("add-market: non-deployer rejected", () => {
    const { result } = simnet.callPublicFn(
      "perp-market", "add-market",
      [Cl.uint(1), Cl.uint(1000n * SCALE), Cl.uint(1000n * SCALE), Cl.uint(50n * SCALE)],
      wallet1
    );
    expect(result).toBeErr(Cl.uint(1000));
  });

  it("calculate-pnl-internal: long profit", () => {
    // size=1BTC ($50k), entry=$50k, current=$55k -> pnl = 50000 * 5000/50000 = $5000
    const { result } = simnet.callReadOnlyFn(
      "perp-market", "calculate-pnl-internal",
      [
        Cl.uint(BTC_PRICE),        // size = $50,000
        Cl.uint(BTC_PRICE),        // entry price = $50,000
        Cl.uint(5_500_000_000_000n), // current = $55,000
        Cl.bool(true),              // is-long
      ],
      deployer
    );
    expect(result).toBeTuple({
      value: Cl.uint(500_000_000_000n), // $5,000
      negative: Cl.bool(false),
    });
  });

  it("calculate-pnl-internal: long loss", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-market", "calculate-pnl-internal",
      [
        Cl.uint(BTC_PRICE),
        Cl.uint(BTC_PRICE),
        Cl.uint(4_500_000_000_000n), // $45,000
        Cl.bool(true),
      ],
      deployer
    );
    expect(result).toBeTuple({
      value: Cl.uint(500_000_000_000n),
      negative: Cl.bool(true),
    });
  });

  it("calculate-pnl-internal: short profit", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-market", "calculate-pnl-internal",
      [
        Cl.uint(BTC_PRICE),
        Cl.uint(BTC_PRICE),
        Cl.uint(4_500_000_000_000n), // price dropped
        Cl.bool(false),              // short
      ],
      deployer
    );
    expect(result).toBeTuple({
      value: Cl.uint(500_000_000_000n),
      negative: Cl.bool(false),
    });
  });

  it("calculate-pnl-internal: zero pnl at same price", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-market", "calculate-pnl-internal",
      [Cl.uint(BTC_PRICE), Cl.uint(BTC_PRICE), Cl.uint(BTC_PRICE), Cl.bool(true)],
      deployer
    );
    expect(result).toBeTuple({
      value: Cl.uint(0),
      negative: Cl.bool(false),
    });
  });

  it("calculate-payout: profit case", () => {
    // collateral=1000, pnl=500 profit, fees=100 -> payout = 1000+500-100 = 1400
    const { result } = simnet.callReadOnlyFn(
      "perp-market", "calculate-payout",
      [Cl.uint(1000), Cl.uint(500), Cl.bool(false), Cl.uint(100)],
      deployer
    );
    expect(result).toBeUint(1400);
  });

  it("calculate-payout: loss within collateral", () => {
    // collateral=1000, loss=300, fees=100 -> payout = 1000-300-100 = 600
    const { result } = simnet.callReadOnlyFn(
      "perp-market", "calculate-payout",
      [Cl.uint(1000), Cl.uint(300), Cl.bool(true), Cl.uint(100)],
      deployer
    );
    expect(result).toBeUint(600);
  });

  it("calculate-payout: loss exceeds collateral -> 0", () => {
    // collateral=100, loss=800, fees=100 -> payout = 0
    const { result } = simnet.callReadOnlyFn(
      "perp-market", "calculate-payout",
      [Cl.uint(100), Cl.uint(800), Cl.bool(true), Cl.uint(100)],
      deployer
    );
    expect(result).toBeUint(0);
  });

  it("open-position: succeeds with valid params", () => {
    fullSetup();
    // Open a long: collateral=$200, size=$1000 (5x leverage)
    const collateral = 20_000_000_000n;  // $200
    const size = 100_000_000_000n;       // $1000

    const { result } = simnet.callPublicFn(
      "perp-market", "open-position",
      [Cl.uint(1), Cl.uint(collateral), Cl.uint(size), Cl.bool(true)],
      wallet1
    );
    expect(result).toBeOk(Cl.tuple({
      "position-id": Cl.uint(0),
      "entry-price": Cl.uint(BTC_PRICE),
      leverage: Cl.uint(5n * SCALE),
      fee: Cl.uint(size * 10n / 10000n), // 0.1% open fee
    }));
  });

  it("open-position: rejects insufficient collateral", () => {
    fullSetup();
    const { result } = simnet.callPublicFn(
      "perp-market", "open-position",
      [Cl.uint(1), Cl.uint(100), Cl.uint(1000), Cl.bool(true)], // below $100 min
      wallet1
    );
    expect(result).toBeErr(Cl.uint(3000));
  });

  it("open-position: rejects inactive market", () => {
    fullSetup();
    // market-id 99 doesn't exist
    const { result } = simnet.callPublicFn(
      "perp-market", "open-position",
      [Cl.uint(99), Cl.uint(20_000_000_000n), Cl.uint(100_000_000_000n), Cl.bool(true)],
      wallet1
    );
    expect(result).toBeErr(Cl.uint(3006));
  });
});
