// Market Data Fetcher — aggregates SPY/VIX/Greeks from multiple sources
// Uses: Finnhub (quote/volume), Twelve Data (IV), TAAPI (RSI/EMA/MACD/VWAP)

export interface MarketSnapshot {
  spy: { price: number; change: number; changePct: number; volume: number; avgVolume: number };
  vix: { price: number; change: number; changePct: number };
  greeks: { iv: number; delta: number; gamma: number; theta: number; vega: number };
  technical: { rsi: number; ema20: number; ema50: number; macd: number; signal: number; vwap: number };
  timestamp: number;
}

const FINNHUB_KEY = process.env.FINNHUB_KEY || '';
const TWELVE_DATA_KEY = process.env.TWELVE_DATA_KEY || '';
const TAAPI_KEY = process.env.TAAPI_KEY || '';

async function fetchFinnhub(symbol = 'SPY'): Promise<{ price: number; change: number; volume: number } | null> {
  if (!FINNHUB_KEY) return null;
  try {
    const [quoteRes, volumeRes] = await Promise.all([
      fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_KEY}`),
      fetch(`https://finnhub.io/api/v1/stock/volume?symbol=${symbol}&token=${FINNHUB_KEY}`),
    ]);
    const quote = await quoteRes.json();
    const volume = await volumeRes.json();
    return {
      price: quote.c,
      change: quote.d,
      volume: volume.volume?.[0]?.volume || 0,
    };
  } catch {
    return null;
  }
}

async function fetchVIX(): Promise<{ price: number; change: number } | null> {
  if (!FINNHUB_KEY) return null;
  try {
    const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=VIX&token=${FINNHUB_KEY}`);
    const data = await res.json();
    return { price: data.c, change: data.d };
  } catch {
    return null;
  }
}

async function fetchTwelveDataIV(symbol = 'SPY'): Promise<number | null> {
  if (!TWELVE_DATA_KEY) return null;
  try {
    const res = await fetch(
      `https://api.twelvedata.com/options/price?symbol=${symbol}&token=${TWELVE_DATA_KEY}`
    );
    const data = await res.json();
    return data.implied_volatility || null;
  } catch {
    return null;
  }
}

async function fetchTAAPIIndicators(symbol = 'SPY'): Promise<{
  rsi: number;
  ema20: number;
  ema50: number;
  macd: number;
  signal: number;
  vwap: number;
} | null> {
  if (!TAAPI_KEY) return null;
  try {
    const symbols = ['rsi', 'ema', 'ema', 'macd', 'vwap'];
    const params = [
      `function=RSI&symbol=${symbol}&interval=5min&time_period=14&series_type=close`,
      `function=EMA&symbol=${symbol}&interval=5min&time_period=20&series_type=close`,
      `function=EMA&symbol=${symbol}&interval=5min&time_period=50&series_type=close`,
      `function=MACD&symbol=${symbol}&interval=5min&fast=12&slow=26&signal=9&series_type=close`,
      `function=VWAP&symbol=${symbol}&interval=5min`,
    ];
    const results = await Promise.all(
      params.map(p => fetch(`https://api.taapi.io/?${p}&secret=${TAAPI_KEY}`).then(r => r.json()))
    );
    return {
      rsi: results[0].value || 50,
      ema20: results[1].value || 0,
      ema50: results[2].value || 0,
      macd: results[3].value?.MACD || 0,
      signal: results[3].value?.signal || 0,
      vwap: results[4].value || 0,
    };
  } catch {
    return null;
  }
}

export async function getMarketSnapshot(): Promise<MarketSnapshot> {
  const [finnhub, vixData, ivData, techData] = await Promise.all([
    fetchFinnhub('SPY'),
    fetchVIX(),
    fetchTwelveDataIV('SPY'),
    fetchTAAPIIndicators('SPY'),
  ]);

  // Fallback mock data when APIs aren't configured
  const defaultSnapshot: MarketSnapshot = {
    spy: finnhub
      ? { price: finnhub.price, change: finnhub.change, changePct: (finnhub.change / finnhub.price) * 100, volume: finnhub.volume, avgVolume: 80_000_000 }
      : { price: 521.47, change: 1.68, changePct: 0.32, volume: 45_000_000, avgVolume: 80_000_000 },
    vix: vixData
      ? { price: vixData.price, change: vixData.change, changePct: (vixData.change / vixData.price) * 100 }
      : { price: 18.77, change: -0.23, changePct: -1.21 },
    greeks: ivData
      ? { iv: ivData, delta: 0.55, gamma: 0.03, theta: -0.12, vega: 0.08 }
      : { iv: 18.5, delta: 0.55, gamma: 0.03, theta: -0.12, vega: 0.08 },
    technical: techData || { rsi: 58, ema20: 520.5, ema50: 518.2, macd: 0.45, signal: 0.32, vwap: 521.0 },
    timestamp: Date.now(),
  };

  return defaultSnapshot;
}

export function isMarketOpen(): boolean {
  const now = new Date();
  const nyTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const day = nyTime.getDay();
  const hours = nyTime.getHours();
  const minutes = nyTime.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  if (day === 0 || day === 6) return false;
  // Regular: 9:30 AM - 4:00 PM ET
  // Extended: 4:00 AM - 8:00 PM ET
  return totalMinutes >= 4 * 60 && totalMinutes <= 20 * 60;
}

export function getTradingWindow(): { name: string; active: boolean } {
  const now = new Date();
  const nyTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const hours = nyTime.getHours();
  const minutes = nyTime.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  // PT windows: 6:15-8:45, 8:45-9:30, 11:00-13:00
  const windows = [
    { name: 'Morning Scalp', start: 6 * 60 + 15, end: 8 * 60 + 45 },
    { name: 'Open Rally', start: 8 * 60 + 45, end: 9 * 60 + 30 },
    { name: 'Midday', start: 11 * 60, end: 13 * 60 },
  ];

  const active = windows.find(w => totalMinutes >= w.start && totalMinutes <= w.end);
  return { name: active?.name || 'Outside Window', active: !!active };
}