const STORAGE_KEY = "perp-trade-history";
const MAX_ENTRIES = 200;

export interface TradeEntry {
  id: string;
  type: "open" | "close";
  market: string;
  side: "Long" | "Short";
  size: number; // USD
  price: number; // USD
  fee: number; // USD
  pnl?: number; // USD, only for close
  txid: string;
  time: number; // timestamp ms
  wallet: string;
}

function load(): TradeEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(entries: TradeEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {}
}

export function addTradeEntry(entry: Omit<TradeEntry, "id" | "time">) {
  const entries = load();
  entries.unshift({
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time: Date.now(),
  });
  save(entries);
}

export function getTradeHistory(wallet?: string): TradeEntry[] {
  const entries = load();
  if (!wallet) return entries;
  return entries.filter((e) => e.wallet === wallet);
}

export function getOrderHistory(wallet?: string): TradeEntry[] {
  return getTradeHistory(wallet);
}

export function clearTradeHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
