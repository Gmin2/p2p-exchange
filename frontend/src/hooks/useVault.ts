import { Cl, cvToValue } from "@stacks/transactions";
import { useCallback, useEffect, useState } from "react";
import { readOnlyCall } from "../lib/contract-utils";
import { useWallet } from "../lib/wallet-context";
import { devnetContractCall, waitForTx } from "../lib/contract-utils";

interface VaultStats {
  totalDeposits: bigint;
  reservedAmount: bigint;
  availableLiquidity: bigint;
  utilizationRatio: number; // 0-100
  lpPrice: bigint;
  lpPriceHuman: number;
  positionNonce: number;
}

interface UserVaultInfo {
  lpBalance: bigint;
  lpBalanceHuman: number;
  poolShare: number; // percentage
}

export function useVaultStats(refreshMs = 30000) {
  const [stats, setStats] = useState<VaultStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const [deposits, reserved, available, utilization, lpPrice, nonce] =
        await Promise.all([
          readOnlyCall({ contractName: "perp-vault", functionName: "get-total-deposits", functionArgs: [] }),
          readOnlyCall({ contractName: "perp-vault", functionName: "get-reserved-amount", functionArgs: [] }),
          readOnlyCall({ contractName: "perp-vault", functionName: "get-available-liquidity", functionArgs: [] }),
          readOnlyCall({ contractName: "perp-vault", functionName: "get-utilization-ratio", functionArgs: [] }),
          readOnlyCall({ contractName: "perp-vault", functionName: "get-lp-price", functionArgs: [] }),
          readOnlyCall({ contractName: "perp-vault", functionName: "get-position-nonce", functionArgs: [] }),
        ]);

      // These are plain uint returns (not wrapped in ok)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const v = (cv: any) => { const r = cvToValue(cv); return BigInt(r?.value ?? r ?? "0"); };

      const totalDep = v(deposits);
      const lpPriceVal = v(lpPrice);
      const utilVal = v(utilization);

      setStats({
        totalDeposits: totalDep,
        reservedAmount: v(reserved),
        availableLiquidity: v(available),
        utilizationRatio: Number(utilVal) / 1e6,
        lpPrice: lpPriceVal,
        lpPriceHuman: Number(lpPriceVal) / 1e8,
        positionNonce: Number(v(nonce)),
      });
    } catch (e) {
      // silently retry
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, refreshMs);
    return () => clearInterval(id);
  }, [fetch, refreshMs]);

  return { stats, loading, refetch: fetch };
}

export function useUserVault() {
  const { stxAddress, connected } = useWallet();
  const [info, setInfo] = useState<UserVaultInfo | null>(null);

  const fetch = useCallback(async () => {
    if (!connected || !stxAddress) return;
    try {
      const [balanceRes, supplyRes] = await Promise.all([
        readOnlyCall({
          contractName: "perp-vault-token",
          functionName: "get-balance",
          functionArgs: [Cl.principal(stxAddress)],
        }),
        readOnlyCall({
          contractName: "perp-vault-token",
          functionName: "get-total-supply",
          functionArgs: [],
        }),
      ]);

      const balVal = cvToValue(balanceRes);
      const supVal = cvToValue(supplyRes);
      // get-balance and get-total-supply return (ok uint)
      const balance = BigInt(balVal?.value ?? balVal ?? "0");
      const supply = BigInt(supVal?.value ?? supVal ?? "0");

      setInfo({
        lpBalance: balance,
        lpBalanceHuman: Number(balance) / 1e6, // STX has 6 decimals in microSTX
        poolShare: supply > 0n ? (Number(balance) / Number(supply)) * 100 : 0,
      });
    } catch (e) {
      // silently retry
    }
  }, [connected, stxAddress]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { info, refetch: fetch };
}

export function useVaultActions() {
  const { devnetWallet } = useWallet();
  const [pending, setPending] = useState(false);

  const deposit = useCallback(
    async (amountMicroStx: bigint) => {
      if (!devnetWallet) throw new Error("No wallet connected");
      setPending(true);
      try {
        const { txid } = await devnetContractCall({
          mnemonic: devnetWallet.mnemonic,
          contractName: "perp-vault",
          functionName: "deposit",
          functionArgs: [Cl.uint(amountMicroStx)],
        });
        const status = await waitForTx(txid);
        return { txid, status };
      } finally {
        setPending(false);
      }
    },
    [devnetWallet]
  );

  const withdraw = useCallback(
    async (lpAmount: bigint) => {
      if (!devnetWallet) throw new Error("No wallet connected");
      setPending(true);
      try {
        const { txid } = await devnetContractCall({
          mnemonic: devnetWallet.mnemonic,
          contractName: "perp-vault",
          functionName: "withdraw",
          functionArgs: [Cl.uint(lpAmount)],
        });
        const status = await waitForTx(txid);
        return { txid, status };
      } finally {
        setPending(false);
      }
    },
    [devnetWallet]
  );

  return { deposit, withdraw, pending };
}
