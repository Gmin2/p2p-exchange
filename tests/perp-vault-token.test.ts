import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;

describe("perp-vault-token", () => {
  it("get-name returns 'Perp LP Token'", () => {
    const { result } = simnet.callReadOnlyFn("perp-vault-token", "get-name", [], deployer);
    expect(result).toBeOk(Cl.stringAscii("Perp LP Token"));
  });

  it("get-symbol returns 'pLP'", () => {
    const { result } = simnet.callReadOnlyFn("perp-vault-token", "get-symbol", [], deployer);
    expect(result).toBeOk(Cl.stringAscii("pLP"));
  });

  it("get-decimals returns u8", () => {
    const { result } = simnet.callReadOnlyFn("perp-vault-token", "get-decimals", [], deployer);
    expect(result).toBeOk(Cl.uint(8));
  });

  it("initial supply is zero", () => {
    const { result } = simnet.callReadOnlyFn("perp-vault-token", "get-total-supply", [], deployer);
    expect(result).toBeOk(Cl.uint(0));
  });

  it("unauthorized mint fails", () => {
    const { result } = simnet.callPublicFn(
      "perp-vault-token", "mint",
      [Cl.uint(1000), Cl.principal(wallet1)],
      wallet1
    );
    expect(result).toBeErr(Cl.uint(1000));
  });

  it("deployer can authorize minter, then minter can mint", () => {
    // Authorize wallet1 as minter
    simnet.callPublicFn(
      "perp-vault-token", "set-authorized-minter",
      [Cl.principal(wallet1), Cl.bool(true)],
      deployer
    );

    // wallet1 can now mint (as direct caller)
    const { result } = simnet.callPublicFn(
      "perp-vault-token", "mint",
      [Cl.uint(1000), Cl.principal(wallet2)],
      wallet1
    );
    expect(result).toBeOk(Cl.bool(true));

    // Check balance
    const { result: balance } = simnet.callReadOnlyFn(
      "perp-vault-token", "get-balance", [Cl.principal(wallet2)], deployer
    );
    expect(balance).toBeOk(Cl.uint(1000));
  });

  it("authorized minter can burn", () => {
    // Setup: authorize and mint
    simnet.callPublicFn(
      "perp-vault-token", "set-authorized-minter",
      [Cl.principal(wallet1), Cl.bool(true)], deployer
    );
    simnet.callPublicFn(
      "perp-vault-token", "mint",
      [Cl.uint(1000), Cl.principal(wallet2)], wallet1
    );

    // Burn
    const { result } = simnet.callPublicFn(
      "perp-vault-token", "burn",
      [Cl.uint(500), Cl.principal(wallet2)], wallet1
    );
    expect(result).toBeOk(Cl.bool(true));

    const { result: balance } = simnet.callReadOnlyFn(
      "perp-vault-token", "get-balance", [Cl.principal(wallet2)], deployer
    );
    expect(balance).toBeOk(Cl.uint(500));
  });

  it("non-deployer cannot set authorized minter", () => {
    const { result } = simnet.callPublicFn(
      "perp-vault-token", "set-authorized-minter",
      [Cl.principal(wallet1), Cl.bool(true)], wallet1
    );
    expect(result).toBeErr(Cl.uint(1000));
  });
});
