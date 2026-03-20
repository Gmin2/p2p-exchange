import { Cl, cvToValue } from "@stacks/transactions";
import { useCallback, useEffect, useState } from "react";
import { readOnlyCall } from "../lib/contract-utils";

interface PriceData {
  price: bigint;
  priceUsd: number;
  timestamp: number;
  confidence: bigint;
}

// Safely extract a bigint from a cvToValue result that might be nested
function extractBigInt(obj: unknown): bigint {
  if (typeof obj === "bigint") return obj;
  if (typeof obj === "number") return BigInt(obj);
  if (typeof obj === "string") return BigInt(obj);
  if (obj && typeof obj === "object" && "value" in obj) {
    return extractBigInt((obj as { value: unknown }).value);
  }
  return 0n;
}

function extractNumber(obj: unknown): number {
  return Number(extractBigInt(obj));
}

export function useOraclePrice(marketId: number, refreshMs = 15000) {
  const [data, setData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const result = await readOnlyCall({
        contractName: "perp-oracle",
        functionName: "get-price",
        functionArgs: [Cl.uint(marketId)],
      });
      const raw = cvToValue(result);

      // get-price returns (ok {price, timestamp, confidence})
      // cvToValue might give: { value: { price: { value: "..." }, ... } }
      // or: { value: { price: "...", ... } }
      const tuple = raw?.value ?? raw;
      if (tuple && tuple.price !== undefined) {
        const price = extractBigInt(tuple.price);
        setData({
          price,
          priceUsd: Number(price) / 1e8,
          timestamp: extractNumber(tuple.timestamp),
          confidence: extractBigInt(tuple.confidence),
        });
      }
    } catch {
      // oracle not available
    } finally {
      setLoading(false);
    }
  }, [marketId]);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, refreshMs);
    return () => clearInterval(id);
  }, [fetch, refreshMs]);

  return { data, loading, refetch: fetch };
}
