// GET /api/status — market status + bot status
import { NextResponse } from 'next/server';
import { getMarketSnapshot, isMarketOpen, getTradingWindow } from '@/lib/market-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [market, marketOpen, tradingWindow] = await Promise.all([
      getMarketSnapshot(),
      Promise.resolve(isMarketOpen()),
      Promise.resolve(getTradingWindow()),
    ]);

    return NextResponse.json({
      status: 'ok',
      timestamp: Date.now(),
      marketOpen,
      tradingWindow: tradingWindow.name,
      tradingWindowActive: tradingWindow.active,
      data: {
        spy: market.spy.price,
        spyChange: market.spy.change,
        spyChangePct: market.spy.changePct,
        vix: market.vix.price,
        vixChange: market.vix.changePct,
        volumeRatio: market.spy.volume / market.spy.avgVolume,
        technical: market.technical,
        greeks: market.greeks,
      },
    });
  } catch (error) {
    return NextResponse.json({ status: 'error', message: String(error) }, { status: 500 });
  }
}