import type { CandlePoint } from "liveline";

// Generate mock price data for BTC-USD
const BASE_PRICE = 67842;

export function generateLineData(count = 200, base = BASE_PRICE) {
  const t = Date.now() / 1000;
  const points = [];
  let price = base;
  for (let i = 0; i < count; i++) {
    price += (Math.random() - 0.48) * 50;
    points.push({ time: t - (count - i), value: price });
  }
  return points;
}

export function generateCandles(count = 100, base = BASE_PRICE): CandlePoint[] {
  const t = Date.now() / 1000;
  const candles: CandlePoint[] = [];
  let price = base;
  for (let i = 0; i < count; i++) {
    const open = price;
    const move = (Math.random() - 0.5) * 30;
    const close = open + move;
    const wickUp = Math.random() * 15;
    const wickDown = Math.random() * 15;
    const high = Math.max(open, close) + wickUp;
    const low = Math.min(open, close) - wickDown;
    candles.push({
      time: t - (count - i) * 60,
      open,
      high,
      low,
      close,
    });
    price = close + (Math.random() - 0.5) * 5; // small gap between candles
  }
  return candles;
}

export function generateOrderbook() {
  const mid = BASE_PRICE;
  const bids = [];
  const asks = [];
  for (let i = 0; i < 15; i++) {
    const spread = (i + 1) * 0.8;
    bids.push({
      price: mid - spread,
      size: Math.random() * 5 + 0.1,
      total: 0,
    });
    asks.push({
      price: mid + spread,
      size: Math.random() * 5 + 0.1,
      total: 0,
    });
  }
  // Calculate totals
  let bidTotal = 0;
  for (const b of bids) {
    bidTotal += b.size;
    b.total = bidTotal;
  }
  let askTotal = 0;
  for (const a of asks) {
    askTotal += a.size;
    a.total = askTotal;
  }
  return { bids, asks, mid };
}

export function generateRecentTrades() {
  const trades = [];
  let price = BASE_PRICE;
  for (let i = 0; i < 20; i++) {
    price += (Math.random() - 0.5) * 10;
    trades.push({
      price: price.toFixed(2),
      size: (Math.random() * 2 + 0.01).toFixed(4),
      side: Math.random() > 0.5 ? "buy" : "sell",
      time: new Date(Date.now() - i * 3000).toLocaleTimeString(),
    });
  }
  return trades;
}
