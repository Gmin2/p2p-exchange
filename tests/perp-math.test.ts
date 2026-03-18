import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const address1 = accounts.get("wallet_1")!;

const SCALE = 100_000_000n;

describe("perp-math", () => {
  it("fp-mul: basic multiply", () => {
    // 2.0 * 3.0 = 6.0
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-mul",
      [Cl.uint(2n * SCALE), Cl.uint(3n * SCALE)],
      address1
    );
    expect(result).toBeUint(6n * SCALE);
  });

  it("fp-mul: fractional multiply", () => {
    // 1.5 * 2.0 = 3.0
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-mul",
      [Cl.uint(150_000_000n), Cl.uint(2n * SCALE)],
      address1
    );
    expect(result).toBeUint(3n * SCALE);
  });

  it("fp-mul: zero", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-mul",
      [Cl.uint(0), Cl.uint(5n * SCALE)],
      address1
    );
    expect(result).toBeUint(0);
  });

  it("fp-mul-down: floor multiply", () => {
    // 1.0 * 0.33333333 = 0.33333333 (floor)
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-mul-down",
      [Cl.uint(SCALE), Cl.uint(33_333_333n)],
      address1
    );
    expect(result).toBeUint(33_333_333n);
  });

  it("fp-div: basic divide", () => {
    // 6.0 / 3.0 = 2.0
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-div",
      [Cl.uint(6n * SCALE), Cl.uint(3n * SCALE)],
      address1
    );
    expect(result).toBeOk(Cl.uint(2n * SCALE));
  });

  it("fp-div: fractional result", () => {
    // 1.0 / 3.0 ~= 0.33333333
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-div",
      [Cl.uint(SCALE), Cl.uint(3n * SCALE)],
      address1
    );
    expect(result).toBeOk(Cl.uint(33_333_333n));
  });

  it("fp-div: divide by zero returns err", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-div",
      [Cl.uint(SCALE), Cl.uint(0)],
      address1
    );
    expect(result).toBeErr(Cl.uint(0));
  });

  it("fp-to-bps: 10 bps of 10000", () => {
    // 10000 * 10 / 10000 = 10
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "fp-to-bps",
      [Cl.uint(10000), Cl.uint(10)],
      address1
    );
    expect(result).toBeUint(10);
  });

  it("min-uint", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "min-uint",
      [Cl.uint(5), Cl.uint(3)],
      address1
    );
    expect(result).toBeUint(3);
  });

  it("max-uint", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "max-uint",
      [Cl.uint(5), Cl.uint(3)],
      address1
    );
    expect(result).toBeUint(5);
  });

  it("abs-diff", () => {
    const { result: r1 } = simnet.callReadOnlyFn(
      "perp-math", "abs-diff", [Cl.uint(10), Cl.uint(3)], address1
    );
    expect(r1).toBeUint(7);

    const { result: r2 } = simnet.callReadOnlyFn(
      "perp-math", "abs-diff", [Cl.uint(3), Cl.uint(10)], address1
    );
    expect(r2).toBeUint(7);
  });

  it("signed-sub: positive result", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "signed-sub",
      [Cl.uint(10), Cl.uint(3)],
      address1
    );
    expect(result).toBeTuple({
      value: Cl.uint(7),
      negative: Cl.bool(false),
    });
  });

  it("signed-sub: negative result", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "signed-sub",
      [Cl.uint(3), Cl.uint(10)],
      address1
    );
    expect(result).toBeTuple({
      value: Cl.uint(7),
      negative: Cl.bool(true),
    });
  });

  it("is-overflow-safe-mul: safe", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "is-overflow-safe-mul",
      [Cl.uint(SCALE), Cl.uint(SCALE)],
      address1
    );
    expect(result).toBeBool(true);
  });

  it("is-overflow-safe-mul: zero is safe", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "is-overflow-safe-mul",
      [Cl.uint(0), Cl.uint(999_999_999_999n)],
      address1
    );
    expect(result).toBeBool(true);
  });

  it("safe-fp-mul: returns ok on safe multiply", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-math", "safe-fp-mul",
      [Cl.uint(2n * SCALE), Cl.uint(3n * SCALE)],
      address1
    );
    expect(result).toBeOk(Cl.uint(6n * SCALE));
  });
});
