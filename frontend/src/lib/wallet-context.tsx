import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ACTIVE_NETWORK } from "./constants";
import { DEVNET_WALLETS, type DevnetWallet } from "./devnet-wallets";
import { initDevnet } from "./devnet-init";

const STORAGE_KEY = "perp-wallet";

interface WalletState {
  connected: boolean;
  stxAddress: string | null;
  stxBalance: bigint;
  network: typeof ACTIVE_NETWORK.name;
  devnetWallet: DevnetWallet | null;
}

interface WalletContextValue extends WalletState {
  connect: (wallet?: DevnetWallet) => Promise<void>;
  disconnect: () => void;
  switchWallet: () => void;
  shortAddress: string | null;
  refreshBalance: () => Promise<void>;
  devnetReady: boolean;
  isDevnet: boolean;
  devnetWallets: DevnetWallet[];
}

const WalletContext = createContext<WalletContextValue | null>(null);

function truncateAddress(addr: string): string {
  if (addr.length <= 12) return addr;
  return `${addr.slice(0, 5)}...${addr.slice(-4)}`;
}

async function fetchBalance(address: string): Promise<bigint> {
  try {
    const res = await fetch(`${ACTIVE_NETWORK.url}/v2/accounts/${address}`);
    const data = await res.json();
    return data.balance?.startsWith("0x")
      ? BigInt(data.balance)
      : BigInt(data.balance || "0");
  } catch {
    return 0n;
  }
}

function saveToStorage(address: string) {
  try {
    localStorage.setItem(STORAGE_KEY, address);
  } catch {}
}

function loadFromStorage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function clearStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const isDevnet = ACTIVE_NETWORK.name === "devnet";
  const [initialized, setInitialized] = useState(false);
  const [devnetReady, setDevnetReady] = useState(false);

  // Auto-initialize devnet contracts on first load
  useEffect(() => {
    if (!isDevnet) { setDevnetReady(true); return; }
    initDevnet((msg) => console.log(`[devnet-init] ${msg}`))
      .then((ok) => setDevnetReady(ok))
      .catch(() => setDevnetReady(false));
  }, [isDevnet]);

  const [state, setState] = useState<WalletState>({
    connected: false,
    stxAddress: null,
    stxBalance: 0n,
    network: ACTIVE_NETWORK.name,
    devnetWallet: null,
  });

  const refreshBalance = useCallback(async () => {
    if (!state.stxAddress) return;
    const balance = await fetchBalance(state.stxAddress);
    setState((prev) => ({ ...prev, stxBalance: balance }));
  }, [state.stxAddress]);

  const connect = useCallback(
    async (wallet?: DevnetWallet) => {
      if (isDevnet) {
        const w = wallet ?? DEVNET_WALLETS[1];
        const balance = await fetchBalance(w.stxAddress);
        saveToStorage(w.stxAddress);
        setState({
          connected: true,
          stxAddress: w.stxAddress,
          stxBalance: balance,
          network: ACTIVE_NETWORK.name,
          devnetWallet: w,
        });
      } else {
        try {
          const { request } = await import("@stacks/connect");
          const response = await request(
            { forceWalletSelect: true },
            "getAddresses"
          );
          const stxEntry = response.addresses.find((a: { address: string }) =>
            a.address.startsWith("S")
          );
          const stxAddr = stxEntry?.address || null;
          const balance = stxAddr ? await fetchBalance(stxAddr) : 0n;
          if (stxAddr) saveToStorage(stxAddr);
          setState({
            connected: true,
            stxAddress: stxAddr,
            stxBalance: balance,
            network: ACTIVE_NETWORK.name,
            devnetWallet: null,
          });
        } catch (err) {
          console.error("[Wallet] Connection failed:", err);
        }
      }
    },
    [isDevnet]
  );

  const disconnect = useCallback(() => {
    clearStorage();
    setState({
      connected: false,
      stxAddress: null,
      stxBalance: 0n,
      network: ACTIVE_NETWORK.name,
      devnetWallet: null,
    });
  }, []);

  // switchWallet: disconnect then let user pick again
  // (used by the "switch" arrow button)
  const switchWallet = useCallback(() => {
    clearStorage();
    setState({
      connected: false,
      stxAddress: null,
      stxBalance: 0n,
      network: ACTIVE_NETWORK.name,
      devnetWallet: null,
    });
  }, []);

  // Restore from localStorage on mount
  useEffect(() => {
    const saved = loadFromStorage();
    if (saved && isDevnet) {
      const found = DEVNET_WALLETS.find((w) => w.stxAddress === saved);
      if (found) {
        fetchBalance(found.stxAddress).then((balance) => {
          setState({
            connected: true,
            stxAddress: found.stxAddress,
            stxBalance: balance,
            network: ACTIVE_NETWORK.name,
            devnetWallet: found,
          });
          setInitialized(true);
        });
        return;
      }
    }
    setInitialized(true);
  }, [isDevnet]);

  // Auto-refresh balance every 15s
  useEffect(() => {
    if (!state.connected || !state.stxAddress) return;
    const interval = setInterval(refreshBalance, 15_000);
    return () => clearInterval(interval);
  }, [state.connected, state.stxAddress, refreshBalance]);

  const shortAddress = useMemo(
    () => (state.stxAddress ? truncateAddress(state.stxAddress) : null),
    [state.stxAddress]
  );

  const value = useMemo<WalletContextValue>(
    () => ({
      ...state,
      connect,
      disconnect,
      switchWallet,
      shortAddress,
      refreshBalance,
      isDevnet,
      devnetReady,
      devnetWallets: DEVNET_WALLETS,
    }),
    [state, connect, disconnect, switchWallet, shortAddress, refreshBalance, isDevnet, devnetReady]
  );

  // Don't render children until we've checked localStorage
  if (!initialized) return null;

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within <WalletProvider>");
  return ctx;
}
