import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;

// Helper: authorize vault as minter on vault-token, and market contract on vault
function setupVault() {
  // The vault contract needs to be authorized as a minter on the vault-token
  const vaultPrincipal = `${deployer}.perp-vault`;
  simnet.callPublicFn(
    "perp-vault-token", "set-authorized-minter",
    [Cl.principal(vaultPrincipal), Cl.bool(true)],
    deployer
  );
}

describe("perp-vault", () => {
  it("initial state is zero", () => {
    const { result: deposits } = simnet.callReadOnlyFn(
      "perp-vault", "get-total-deposits", [], deployer
    );
    expect(deposits).toBeUint(0);

    const { result: reserves } = simnet.callReadOnlyFn(
      "perp-vault", "get-reserved-amount", [], deployer
    );
    expect(reserves).toBeUint(0);

    const { result: lp } = simnet.callReadOnlyFn(
      "perp-vault", "get-lp-price", [], deployer
    );
    expect(lp).toBeUint(100_000_000n); // SCALE = 1.0
  });

  it("deposit: first deposit mints 1:1 LP tokens", () => {
    setupVault();
    const amount = 1_000_000n; // 0.01 STX

    const { result } = simnet.callPublicFn(
      "perp-vault", "deposit", [Cl.uint(amount)], wallet1
    );
    expect(result).toBeOk(
      Cl.tuple({
        "lp-tokens": Cl.uint(amount),
        amount: Cl.uint(amount),
      })
    );

    const { result: deposits } = simnet.callReadOnlyFn(
      "perp-vault", "get-total-deposits", [], deployer
    );
    expect(deposits).toBeUint(amount);
  });

  it("deposit: rejects amount below minimum", () => {
    setupVault();
    const { result } = simnet.callPublicFn(
      "perp-vault", "deposit", [Cl.uint(100)], wallet1 // below MIN-DEPOSIT
    );
    expect(result).toBeErr(Cl.uint(4001));
  });

  it("deposit: rejects when paused", () => {
    setupVault();
    simnet.callPublicFn("perp-vault", "set-paused", [Cl.bool(true)], deployer);

    const { result } = simnet.callPublicFn(
      "perp-vault", "deposit", [Cl.uint(1_000_000n)], wallet1
    );
    expect(result).toBeErr(Cl.uint(1001));

    // Unpause for other tests
    simnet.callPublicFn("perp-vault", "set-paused", [Cl.bool(false)], deployer);
  });

  it("set-authorized-contract: only deployer", () => {
    const { result } = simnet.callPublicFn(
      "perp-vault", "set-authorized-contract",
      [Cl.principal(wallet1), Cl.bool(true)],
      wallet1
    );
    expect(result).toBeErr(Cl.uint(1000));
  });

  it("get-utilization-ratio: zero when no deposits", () => {
    const { result } = simnet.callReadOnlyFn(
      "perp-vault", "get-utilization-ratio", [], deployer
    );
    expect(result).toBeUint(0);
  });
});
