import { useCallback, useEffect, useState } from "react";
import { type ClarityValue, cvToValue } from "@stacks/transactions";
import { readOnlyCall } from "../lib/contract-utils";

interface UseContractReadOptions {
  contractName: string;
  functionName: string;
  functionArgs?: ClarityValue[];
  enabled?: boolean;
  refreshInterval?: number; // ms, 0 = no auto-refresh
}

interface UseContractReadResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useContractRead<T = unknown>(
  opts: UseContractReadOptions
): UseContractReadResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const argsKey = JSON.stringify(opts.functionArgs?.map((a) => a.type) ?? []);

  const fetch = useCallback(async () => {
    if (opts.enabled === false) return;
    setLoading(true);
    setError(null);
    try {
      const result = await readOnlyCall({
        contractName: opts.contractName,
        functionName: opts.functionName,
        functionArgs: opts.functionArgs ?? [],
      });
      const parsed = cvToValue(result) as T;
      setData(parsed);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Read failed");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.contractName, opts.functionName, argsKey, opts.enabled]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  useEffect(() => {
    if (!opts.refreshInterval || opts.refreshInterval <= 0) return;
    if (opts.enabled === false) return;
    const id = setInterval(fetch, opts.refreshInterval);
    return () => clearInterval(id);
  }, [fetch, opts.refreshInterval, opts.enabled]);

  return { data, loading, error, refetch: fetch };
}
