import { Cl, cvToValue } from "@stacks/transactions";
import { useCallback, useEffect, useState } from "react";
import { readOnlyCall, devnetContractCall, waitForTx } from "../lib/contract-utils";
import { useWallet } from "../lib/wallet-context";
import { addTradeEntry } from "../lib/trade-history";

export interface Position {
  positionId: number;
  owner: string;
  marketId: number;
  collateralAmount: bigint;
  size: bigint;
  entryPrice: bigint;
  isLong: boolean;
  leverage: bigint;
  openBlock: number;
  lastFundingBlock: number;
}

export interface MarketState {
  oiLong: bigint;
  oiShort: bigint;
  lastFundingBlock: number;
  cumulativeFundingLong: bigint;
  cumulativeFundingShort: bigint;
}

export interface PnlResult {
  value: bigint;
  negative: boolean;
}

export function useMarketState(marketId: number, refreshMs = 30000) {
  const [state, setState] = useState<MarketState | null>(null);

  const fetch = useCallback(async () => {
    try {
      const result = await readOnlyCall({
        contractName: "perp-market",
        functionName: "get-market-state",
        functionArgs: [Cl.uint(marketId)],
      });
      const raw = cvToValue(result);
      // map-get? returns (optional tuple), unwrap the .value layer
      const val = raw?.value ?? raw;
      if (val && val["oi-long"] !== undefined) {
        const g = (k: string) => val[k]?.value ?? val[k];
        setState({
          oiLong: BigInt(g("oi-long")),
          oiShort: BigInt(g("oi-short")),
          lastFundingBlock: Number(g("last-funding-block")),
          cumulativeFundingLong: BigInt(g("cumulative-funding-long")),
          cumulativeFundingShort: BigInt(g("cumulative-funding-short")),
        });
      }
    } catch {
      // silently retry
    }
  }, [marketId]);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, refreshMs);
    return () => clearInterval(id);
  }, [fetch, refreshMs]);

  return { state, refetch: fetch };
}

export function useUserPositions(refreshMs = 30000) {
  const { stxAddress, connected } = useWallet();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!connected || !stxAddress) {
      setPositions([]);
      setLoading(false);
      return;
    }
    try {
      // Get position count
      const countResult = await readOnlyCall({
        contractName: "perp-market",
        functionName: "get-user-position-count",
        functionArgs: [Cl.principal(stxAddress)],
      });
      const count = Number(cvToValue(countResult));

      // Fetch each position
      const fetched: Position[] = [];
      for (let i = 0; i < count; i++) {
        const idResult = await readOnlyCall({
          contractName: "perp-market",
          functionName: "get-user-position-id",
          functionArgs: [Cl.principal(stxAddress), Cl.uint(i)],
        });
        const idVal = cvToValue(idResult);
        // map-get? returns (optional uint), cvToValue gives { value: "3" } or null
        const posId = Number(idVal?.value ?? idVal);
        if (isNaN(posId)) continue;

        const posResult = await readOnlyCall({
          contractName: "perp-market",
          functionName: "get-position",
          functionArgs: [Cl.uint(posId)],
        });
        const posRaw = cvToValue(posResult);
        // map-get? returns (optional tuple), cvToValue gives { value: {...} } or null
        const pos = posRaw?.value ?? posRaw;
        if (pos) {
          fetched.push({
            positionId: posId,
            owner: pos.owner?.value ?? pos.owner,
            marketId: Number(pos["market-id"]?.value ?? pos["market-id"]),
            collateralAmount: BigInt(pos["collateral-amount"]?.value ?? pos["collateral-amount"]),
            size: BigInt(pos.size?.value ?? pos.size),
            entryPrice: BigInt(pos["entry-price"]?.value ?? pos["entry-price"]),
            isLong: pos["is-long"]?.value ?? pos["is-long"],
            leverage: BigInt(pos.leverage?.value ?? pos.leverage),
            openBlock: Number(pos["open-block"]?.value ?? pos["open-block"]),
            lastFundingBlock: Number(pos["last-funding-block"]?.value ?? pos["last-funding-block"]),
          });
        }
      }
      setPositions(fetched);
    } catch {
      // Contracts not deployed yet or node not ready -- silently retry
    } finally {
      setLoading(false);
    }
  }, [connected, stxAddress]);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, refreshMs);
    return () => clearInterval(id);
  }, [fetch, refreshMs]);

  return { positions, loading, refetch: fetch };
}

export function usePositionPnl(positionId: number, currentPrice: bigint) {
  const [pnl, setPnl] = useState<PnlResult | null>(null);

  useEffect(() => {
    if (currentPrice <= 0n) return;
    readOnlyCall({
      contractName: "perp-market",
      functionName: "calculate-pnl",
      functionArgs: [Cl.uint(positionId), Cl.uint(currentPrice)],
    }).then((result) => {
      const val = cvToValue(result);
      if (val?.value) {
        setPnl({
          value: BigInt(val.value.value),
          negative: val.value.negative,
        });
      }
    }).catch(() => {});
  }, [positionId, currentPrice]);

  return pnl;
}

export function useTradeActions() {
  const { devnetWallet } = useWallet();
  const [pending, setPending] = useState(false);

  const openPosition = useCallback(
    async (opts: {
      marketId: number;
      collateral: bigint;
      size: bigint;
      isLong: boolean;
      entryPrice?: number;
    }) => {
      if (!devnetWallet) throw new Error("No wallet connected");
      setPending(true);
      try {
        const { txid } = await devnetContractCall({
          mnemonic: devnetWallet.mnemonic,
          contractName: "perp-market",
          functionName: "open-position",
          functionArgs: [
            Cl.uint(opts.marketId),
            Cl.uint(opts.collateral),
            Cl.uint(opts.size),
            Cl.bool(opts.isLong),
          ],
        });
        const status = await waitForTx(txid);
        if (status === "success") {
          const sizeUsd = Number(opts.size) / 1e8;
          addTradeEntry({
            type: "open",
            market: opts.marketId === 1 ? "BTC-USD" : "STX-USD",
            side: opts.isLong ? "Long" : "Short",
            size: sizeUsd,
            price: opts.entryPrice ?? 0,
            fee: sizeUsd * 0.001,
            txid,
            wallet: devnetWallet.stxAddress,
          });
        }
        return { txid, status };
      } finally {
        setPending(false);
      }
    },
    [devnetWallet]
  );

  const closePosition = useCallback(
    async (positionId: number, positionInfo?: { market: string; side: "Long" | "Short"; size: number; entryPrice: number; exitPrice: number }) => {
      if (!devnetWallet) throw new Error("No wallet connected");
      setPending(true);
      try {
        const { txid } = await devnetContractCall({
          mnemonic: devnetWallet.mnemonic,
          contractName: "perp-market",
          functionName: "close-position",
          functionArgs: [Cl.uint(positionId)],
        });
        const status = await waitForTx(txid);
        if (status === "success" && positionInfo) {
          const pnlRaw = positionInfo.side === "Long"
            ? positionInfo.size * (positionInfo.exitPrice - positionInfo.entryPrice) / positionInfo.entryPrice
            : positionInfo.size * (positionInfo.entryPrice - positionInfo.exitPrice) / positionInfo.entryPrice;
          addTradeEntry({
            type: "close",
            market: positionInfo.market,
            side: positionInfo.side,
            size: positionInfo.size,
            price: positionInfo.exitPrice,
            fee: positionInfo.size * 0.001,
            pnl: pnlRaw,
            txid,
            wallet: devnetWallet.stxAddress,
          });
        }
        return { txid, status };
      } finally {
        setPending(false);
      }
    },
    [devnetWallet]
  );

  return { openPosition, closePosition, pending };
}
