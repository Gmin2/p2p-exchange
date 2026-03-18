import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;

describe("perp-oracle", () => {
  it("get-price returns mock BTC price (market-id u1)", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-oracle", "get-price", [Cl.uint(1)], deployer
    );
    expect(result).toBeOk(
      Cl.tuple({
        price: Cl.uint(5_000_000_000_000n),
        timestamp: Cl.uint(0),
        confidence: Cl.uint(50_000_000n),
      })
    );
  });

  it("get-price returns mock STX price (market-id u2)", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-oracle", "get-price", [Cl.uint(2)], deployer
    );
    expect(result).toBeOk(
      Cl.tuple({
        price: Cl.uint(100_000_000n),
        timestamp: Cl.uint(0),
        confidence: Cl.uint(50_000_000n),
      })
    );
  });

  it("get-price returns err for invalid market-id", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-oracle", "get-price", [Cl.uint(99)], deployer
    );
    expect(result).toBeErr(Cl.uint(2004));
  });

  it("mock-oracle: set-btc-price updates price", () => {
    const newPrice = 6_000_000_000_000n;
    simnet.callPublicFn(
      "mock-oracle", "set-btc-price", [Cl.uint(newPrice)], deployer
    );
    const { result } = simnet.callReadOnlyFn(
      "perp-oracle", "get-price", [Cl.uint(1)], deployer
    );
    // Verify price and confidence updated, timestamp depends on block height
    const tuple = (result as any).value.value;
    expect(tuple.price).toBeUint(newPrice);
    expect(tuple.confidence).toBeUint(50_000_000n);
  });

  it("mock-oracle: non-deployer cannot set price", () => {
    const { result } = simnet.callPublicFn(
      "mock-oracle", "set-btc-price", [Cl.uint(1)], wallet1
    );
    expect(result).toBeErr(Cl.uint(1000));
  });

  it("mock-oracle: set-price-valid makes oracle fail", () => {
    simnet.callPublicFn("mock-oracle", "set-price-valid", [Cl.bool(false)], deployer);
    const { result } = simnet.callReadOnlyFn(
      "perp-oracle", "get-price", [Cl.uint(1)], deployer
    );
    expect(result).toBeErr(Cl.uint(2003));
  });

  it("is-price-fresh: fresh timestamp returns true", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-oracle", "is-price-fresh",
      [Cl.uint(simnet.blockHeight - 1)],
      deployer
    );
    expect(result).toBeBool(true);
  });

  it("is-confidence-acceptable: zero confidence is ok", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-oracle", "is-confidence-acceptable",
      [Cl.uint(50000_00000000n), Cl.uint(0)],
      deployer
    );
    expect(result).toBeBool(true);
  });
});
