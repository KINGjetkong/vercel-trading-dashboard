// POST /api/ai-decision — Manus Forge brain decision
import { NextRequest, NextResponse } from 'next/server';
import { getMarketSnapshot } from '@/lib/market-data';
import { getManusDecision } from '@/lib/manus-brain';
import { computePrediction } from '@/lib/prediction-engine';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { accountPnl = 0, positions = 0 } = body;

    const market = await getMarketSnapshot();
    const manus = await getManusDecision({
      vix: market.vix.price,
      vixChange: market.vix.changePct,
      spyPrice: market.spy.price,
      spyChange: market.spy.changePct,
      volumeRatio: market.spy.volume / market.spy.avgVolume,
      accountPnl,
      positions,
      time: new Date().toLocaleTimeString('en-US', { hour12: false, timeZone: 'America/New_York' }),
      rsi: market.technical.rsi,
      macd: market.technical.macd,
    });

    const prediction = computePrediction(market, manus);

    return NextResponse.json({
      status: 'ok',
      timestamp: Date.now(),
      decision: manus,
      prediction,
    });
  } catch (error) {
    return NextResponse.json({ status: 'error', message: String(error) }, { status: 500 });
  }
}