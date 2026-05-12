// Tradier API — positions, orders, account balance
// Sandbox vs Live: use account type to determine endpoint

export interface Position {
  id: string;
  symbol: string;
  quantity: number;
  costBasis: number;
  currentPrice: number;
  marketValue: number;
  pnl: number;
  pnlPct: number;
  date: string;
  optionDetails?: {
    strike: number;
    expiration: string;
    type: 'call' | 'put';
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
  };
}

export interface AccountSummary {
  accountId: string;
  balance: number;
  buyingPower: number;
  totalValue: number;
  dayTradeCount: number;
  portfolioValue: number;
  cash: number;
}

const TRADIER_KEY = process.env.TRADIER_API_KEY || '';
const TRADIER_ACCOUNT_ID = process.env.TRADIER_ACCOUNT_ID || '';
const TRADIER_SANDBOX_ID = process.env.TRADIER_SANDBOX_ACCOUNT_ID || 'VA45694234';
const IS_SANDBOX = process.env.TRADIER_ENV === 'sandbox';

function getBaseUrl(): string {
  return IS_SANDBOX
    ? 'https://sandbox.tradier.com/v1'
    : 'https://api.tradier.com/v1';
}

function getHeaders(): HeadersInit {
  return {
    'Authorization': `Bearer ${TRADIER_KEY}`,
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };
}

export async function getPositions(): Promise<Position[]> {
  if (!TRADIER_KEY) {
    return getMockPositions();
  }

  try {
    const accountId = IS_SANDBOX ? TRADIER_SANDBOX_ID : TRADIER_ACCOUNT_ID;
    const res = await fetch(
      `${getBaseUrl()}/accounts/${accountId}/positions`,
      { headers: getHeaders() }
    );
    const data = await res.json();
    const positions: Position[] = data.accounts?.account?.positions?.position || [];

    return positions.map((p: any) => ({
      id: p.id,
      symbol: p.symbol,
      quantity: parseFloat(p.quantity),
      costBasis: parseFloat(p.cost_basis),
      currentPrice: parseFloat(p.quantity) > 0
        ? parseFloat(p.market_value) / parseFloat(p.quantity)
        : parseFloat(p.market_value),
      marketValue: parseFloat(p.market_value),
      pnl: parseFloat(p.unrealized_pnl),
      pnlPct: parseFloat(p.cost_basis) > 0
        ? (parseFloat(p.unrealized_pnl) / parseFloat(p.cost_basis)) * 100
        : 0,
      date: p.date_acquired,
    }));
  } catch {
    return getMockPositions();
  }
}

export async function getAccountSummary(): Promise<AccountSummary> {
  if (!TRADIER_KEY) {
    return getMockAccountSummary();
  }

  try {
    const accountId = IS_SANDBOX ? TRADIER_SANDBOX_ID : TRADIER_ACCOUNT_ID;
    const res = await fetch(
      `${getBaseUrl()}/accounts/${accountId}/balances`,
      { headers: getHeaders() }
    );
    const data = await res.json();
    const acc = data.accounts?.account || {};

    return {
      accountId: acc.id,
      balance: parseFloat(acc.cash) || 0,
      buyingPower: parseFloat(acc.buying_power) || 0,
      totalValue: parseFloat(acc.total_equity) || 0,
      dayTradeCount: acc.day_trades || 0,
      portfolioValue: parseFloat(acc.portfolio_value) || 0,
      cash: parseFloat(acc.cash) || 0,
    };
  } catch {
    return getMockAccountSummary();
  }
}

export async function getOrders(): Promise<any[]> {
  if (!TRADIER_KEY) return [];

  try {
    const accountId = IS_SANDBOX ? TRADIER_SANDBOX_ID : TRADIER_ACCOUNT_ID;
    const res = await fetch(
      `${getBaseUrl()}/accounts/${accountId}/orders?status=open`,
      { headers: getHeaders() }
    );
    const data = await res.json();
    return data.accounts?.account?.orders?.order || [];
  } catch {
    return [];
  }
}

export async function cancelOrder(orderId: string): Promise<boolean> {
  if (!TRADIER_KEY || IS_SANDBOX) return false;

  try {
    const accountId = TRADIER_ACCOUNT_ID;
    const res = await fetch(
      `${getBaseUrl()}/accounts/${accountId}/orders/${orderId}`,
      { method: 'DELETE', headers: getHeaders() }
    );
    return res.ok;
  } catch {
    return false;
  }
}

function getMockPositions(): Position[] {
  return [
    {
      id: 'mock-1',
      symbol: 'SPY',
      quantity: 5,
      costBasis: 2580.00,
      currentPrice: 261.35,
      marketValue: 1306.75,
      pnl: 6.75,
      pnlPct: 0.52,
      date: new Date().toISOString().split('T')[0],
      optionDetails: {
        strike: 521,
        expiration: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        type: 'call',
        delta: 0.55,
        gamma: 0.03,
        theta: -0.08,
        vega: 0.12,
      },
    },
  ];
}

function getMockAccountSummary(): AccountSummary {
  return {
    accountId: IS_SANDBOX ? 'VA45694234' : '6YB58263',
    balance: 12458.33,
    buyingPower: 24916.66,
    totalValue: 28745.00,
    dayTradeCount: 0,
    portfolioValue: 28745.00,
    cash: 12458.33,
  };
}