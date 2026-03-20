import { Cl, cvToValue } from "@stacks/transactions";
import { useCallback, useEffect, useState } from "react";
import { readOnlyCall, devnetContractCall, waitForTx } from "../lib/contract-utils";
import { useWallet } from "../lib/wallet-context";

export interface AtRiskPosition {
  positionId: number;
  owner: string;
  marketId: number;
  size: bigint;
  collateral: bigint;
  entryPrice: bigint;
  isLong: boolean;
  marginRatio: number; // percentage
  isLiquidatable: boolean;
  estimatedReward: bigint;
}

export function useAtRiskPositions(refreshMs = 30000) {
  const [positions, setPositions] = useState<AtRiskPosition[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      // Get total position nonce to know how many positions exist
      const nonceResult = await readOnlyCall({
        contractName: "perp-vault",
        functionName: "get-position-nonce",
        functionArgs: [],
      });
      const nonce = Number(cvToValue(nonceResult));

      // Get current price
      const priceResult = await readOnlyCall({
        contractName: "perp-oracle",
        functionName: "get-price",
        functionArgs: [Cl.uint(1)],
      });
      const priceVal = cvToValue(priceResult);
      // get-price returns (ok {price, timestamp, confidence}), need to dig into nested value
      const priceField = priceVal?.value?.price;
      const currentPrice = BigInt(priceField?.value ?? priceField ?? "0");

      if (currentPrice === 0n) return;

      const atRisk: AtRiskPosition[] = [];

      // Scan all position IDs
      for (let id = 0; id < nonce; id++) {
        try {
          const posResult = await readOnlyCall({
            contractName: "perp-market",
            functionName: "get-position",
            functionArgs: [Cl.uint(id)],
          });
          const posRaw = cvToValue(posResult);
          const pos = posRaw?.value ?? posRaw;
          if (!pos) continue; // deleted position

          // Get margin ratio -- returns (ok uint)
          const marginResult = await readOnlyCall({
            contractName: "perp-market",
            functionName: "get-margin-ratio",
            functionArgs: [Cl.uint(id), Cl.uint(currentPrice)],
          });
          const marginVal = cvToValue(marginResult);
          const marginRatio = Number(marginVal?.value ?? marginVal) / 1e8;

          // Get liquidatable status -- returns (ok bool)
          const liqResult = await readOnlyCall({
            contractName: "perp-market",
            functionName: "is-liquidatable",
            functionArgs: [Cl.uint(id), Cl.uint(currentPrice)],
          });
          const liqVal = cvToValue(liqResult);
          const isLiquidatable = (liqVal?.value ?? liqVal) === true;

          // Get keeper reward estimate -- returns (ok uint)
          const rewardResult = await readOnlyCall({
            contractName: "perp-liquidation",
            functionName: "estimate-keeper-reward",
            functionArgs: [Cl.uint(id)],
          });
          const rewardVal = cvToValue(rewardResult);
          const reward = BigInt(rewardVal?.value ?? rewardVal ?? "0");

          // Only show positions with margin < 10%
          if (marginRatio < 0.1) {
            atRisk.push({
              positionId: id,
              owner: pos.owner?.value ?? pos.owner,
              marketId: Number(pos["market-id"]?.value ?? pos["market-id"]),
              size: BigInt(pos.size?.value ?? pos.size),
              collateral: BigInt(pos["collateral-amount"]?.value ?? pos["collateral-amount"]),
              entryPrice: BigInt(pos["entry-price"]?.value ?? pos["entry-price"]),
              isLong: pos["is-long"]?.value ?? pos["is-long"],
              marginRatio: marginRatio * 100,
              isLiquidatable,
              estimatedReward: reward,
            });
          }
        } catch {
          // Position might not exist or be deleted
          continue;
        }
      }

      // Sort by margin ratio ascending (most at-risk first)
      atRisk.sort((a, b) => a.marginRatio - b.marginRatio);
      setPositions(atRisk);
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

  return { positions, loading, refetch: fetch };
}

export function useLiquidateAction() {
  const { devnetWallet } = useWallet();
  const [pending, setPending] = useState(false);

  const liquidate = useCallback(
    async (positionId: number) => {
      if (!devnetWallet) throw new Error("No wallet connected");
      setPending(true);
      try {
        const { txid } = await devnetContractCall({
          mnemonic: devnetWallet.mnemonic,
          contractName: "perp-liquidation",
          functionName: "liquidate",
          functionArgs: [Cl.uint(positionId)],
        });
        const status = await waitForTx(txid);
        return { txid, status };
      } finally {
        setPending(false);
      }
    },
    [devnetWallet]
  );

  return { liquidate, pending };
}
