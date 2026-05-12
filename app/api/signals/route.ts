// GET /api/signals — current signal + confidence
import { NextResponse } from 'next/server';
import { getMarketSnapshot } from '@/lib/market-data';
import { getManusDecision } from '@/lib/manus-brain';
import { computePrediction } from '@/lib/prediction-engine';
import { formatTime } from '@/lib/vos-formatter';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [market] = await Promise.all([getMarketSnapshot()]);

    const manus = await getManusDecision({
      vix: market.vix.price,
      vixChange: market.vix.changePct,
      spyPrice: market.spy.price,
      spyChange: market.spy.changePct,
      volumeRatio: market.spy.volume / market.spy.avgVolume,
      accountPnl: 0,
      positions: 0,
      time: formatTime(),
      rsi: market.technical.rsi,
      macd: market.technical.macd,
    });

    const prediction = computePrediction(market, manus);

    return NextResponse.json({
      status: 'ok',
      timestamp: Date.now(),
      signal: manus.decision,
      confidence: manus.confidence,
      prediction,
      rawSignals: prediction.signals,
    });
  } catch (error) {
    return NextResponse.json({ status: 'error', message: String(error) }, { status: 500 });
  }
}