import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;

describe("perp-fee-manager", () => {
  it("calculate-open-fee: 0.1% of 10000", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-fee-manager", "calculate-open-fee", [Cl.uint(10000)], deployer
    );
    expect(result).toBeUint(10); // 10000 * 10 / 10000 = 10
  });

  it("calculate-close-fee: 0.1% of 50000", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-fee-manager", "calculate-close-fee", [Cl.uint(50000)], deployer
    );
    expect(result).toBeUint(50);
  });

  it("calculate-liquidation-fee: 5% of 10000", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-fee-manager", "calculate-liquidation-fee", [Cl.uint(10000)], deployer
    );
    expect(result).toBeUint(500);
  });

  it("calculate-borrow-fee: 0.01% per block, 100 blocks", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-fee-manager", "calculate-borrow-fee",
      [Cl.uint(1_000_000), Cl.uint(100)], deployer
    );
    // 1000000 * 1 * 100 / 10000 = 10000
    expect(result).toBeUint(10000);
  });

  it("split-fee: 30% protocol / 70% LP", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-fee-manager", "split-fee", [Cl.uint(10000)], deployer
    );
    expect(result).toBeTuple({
      protocol: Cl.uint(3000),
      lp: Cl.uint(7000),
    });
  });

  it("deployer can set open fee", () => {
    const { result } = simnet.callPublicFn(
      "perp-fee-manager", "set-open-fee", [Cl.uint(20)], deployer
    );
    expect(result).toBeOk(Cl.bool(true));

    const { result: bps } = simnet.callReadOnlyFn(
      "perp-fee-manager", "get-open-fee-bps", [], deployer
    );
    expect(bps).toBeUint(20);
  });

  it("non-deployer cannot set fees", () => {
    const { result } = simnet.callPublicFn(
      "perp-fee-manager", "set-open-fee", [Cl.uint(20)], wallet1
    );
    expect(result).toBeErr(Cl.uint(1000));
  });

  it("set-open-fee rejects > 10%", () => {
    const { result } = simnet.callPublicFn(
      "perp-fee-manager", "set-open-fee", [Cl.uint(1001)], deployer
    );
    expect(result).toBeErr(Cl.uint(1002));
  });
});
