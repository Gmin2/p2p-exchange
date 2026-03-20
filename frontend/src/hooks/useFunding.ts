import { Cl, cvToValue } from "@stacks/transactions";
import { useCallback, useEffect, useState } from "react";
import { readOnlyCall } from "../lib/contract-utils";

interface FundingState {
  currentRate: bigint;
  isPositive: boolean; // true = longs pay shorts
  ratePercentage: number;
}

export function useFundingRate(marketId: number, refreshMs = 60000) {
  const [funding, setFunding] = useState<FundingState | null>(null);

  const fetch = useCallback(async () => {
    try {
      const result = await readOnlyCall({
        contractName: "perp-funding",
        functionName: "get-current-funding-rate",
        functionArgs: [Cl.uint(marketId)],
      });
      const val = cvToValue(result);
      if (val?.value) {
        const rate = BigInt(val.value.rate);
        setFunding({
          currentRate: rate,
          isPositive: val.value["is-positive"],
          ratePercentage: Number(rate) / 1e8 * 100,
        });
      }
    } catch {
      // funding not initialized
    }
  }, [marketId]);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, refreshMs);
    return () => clearInterval(id);
  }, [fetch, refreshMs]);

  return { funding, refetch: fetch };
}
