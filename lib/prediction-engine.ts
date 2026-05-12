// Prediction Engine — ML-based price direction prediction
// Weights: momentum 25%, greeks 20%, vix 20%, volume 15%, ai 20%

import { MarketSnapshot } from './market-data';
import { ManusDecision } from './manus-brain';

export interface PricePrediction {
  direction: 'UP' | 'DOWN' | 'SIDEWAYS';
  confidence: number;
  targetPrice: number;
  timeframe: string;
  signals: {
    momentum: number;
    greeks: number;
    vix: number;
    volume: number;
    ai: number;
  };
  composite: number;
  recommendation: 'BUY' | 'WAIT' | 'SELL';
  reasoning: string;
}

interface SignalComponents {
  momentum: number;
  greeks: number;
  vix: number;
  volume: number;
  ai: number;
}

const WEIGHTS = {
  momentum: 0.25,
  greeks: 0.20,
  vix: 0.20,
  volume: 0.15,
  ai: 0.20,
};

export function computePrediction(
  market: MarketSnapshot,
  manus: ManusDecision
): PricePrediction {
  const signals = computeSignals(market, manus);
  const composite = computeComposite(signals);
  const direction = composite > 55 ? 'UP' : composite < 45 ? 'DOWN' : 'SIDEWAYS';
  const recommendation = composite > 65 ? 'BUY' : composite < 35 ? 'SELL' : 'WAIT';

  const volatility = market.vix.price / 100;
  const timeframeMap: Record<string, number> = { '5min': 0.10, '15min': 0.25, '60min': 0.50 };
  const timeframe = '5min';
  const moveSize = volatility * timeframeMap[timeframe];
  const targetPrice = market.spy.price * (1 + (direction === 'UP' ? moveSize : direction === 'DOWN' ? -moveSize : 0));

  const reasoning = buildReasoning(signals, direction, market, manus);

  return {
    direction,
    confidence: Math.round(composite),
    targetPrice,
    timeframe,
    signals,
    composite,
    recommendation,
    reasoning,
  };
}

function computeSignals(market: MarketSnapshot, manus: ManusDecision): SignalComponents {
  // Momentum signal: SPY 1min/5min change
  const momentum = 50 + (market.spy.changePct * 20);
  const clampedMomentum = Math.min(100, Math.max(0, momentum));

  // Greeks signal: IV + delta
  const ivFactor = market.vix.price < 15 ? 1.1 : market.vix.price > 25 ? 0.7 : 1.0;
  const greeks = 50 + ((market.greeks.delta - 0.5) * 40) + ((1 - market.greeks.iv / 30) * 20);
  const clampedGreeks = Math.min(100, Math.max(0, greeks * ivFactor));

  // VIX signal: lower VIX = better for calls (BUY bias)
  const vix = market.vix.price < 15 ? 70 : market.vix.price < 20 ? 55 : market.vix.price < 25 ? 45 : 30;
  const clampedVix = Math.min(100, Math.max(0, vix));

  // Volume signal: relative to average
  const volRatio = market.spy.volume / market.spy.avgVolume;
  const volume = 50 + ((volRatio - 1) * 30);
  const clampedVolume = Math.min(100, Math.max(0, volume));

  // AI signal: Manus Forge decision mapped to 0-100
  const ai = manus.confidence;

  return {
    momentum: clampedMomentum,
    greeks: clampedGreeks,
    vix: clampedVix,
    volume: clampedVolume,
    ai,
  };
}

function computeComposite(signals: SignalComponents): number {
  return (
    signals.momentum * WEIGHTS.momentum +
    signals.greeks * WEIGHTS.greeks +
    signals.vix * WEIGHTS.vix +
    signals.volume * WEIGHTS.volume +
    signals.ai * WEIGHTS.ai
  );
}

function buildReasoning(
  signals: SignalComponents,
  direction: string,
  market: MarketSnapshot,
  manus: ManusDecision
): string {
  const parts: string[] = [];

  if (signals.momentum > 60) parts.push('strong momentum');
  else if (signals.momentum < 40) parts.push('weak momentum');

  if (market.vix.price < 15) parts.push('low VIX favorable');
  else if (market.vix.price > 22) parts.push('elevated VIX caution');

  if (market.greeks.delta > 0.6) parts.push('high delta exposure');
  else if (market.greeks.delta < 0.4) parts.push('low delta');

  parts.push(`Manus: ${manus.decision} ${manus.confidence}%`);

  return `${parts.slice(0, 3).join(' | ')}. Direction: ${direction}`;
}

export function getSignalBreakdown(signals: SignalComponents): { label: string; value: number; color: string }[] {
  return [
    { label: 'Momentum', value: signals.momentum, color: signals.momentum > 55 ? '#00ff88' : signals.momentum < 45 ? '#ff4444' : '#0066ff' },
    { label: 'Greeks', value: signals.greeks, color: signals.greeks > 55 ? '#00ff88' : signals.greeks < 45 ? '#ff4444' : '#0066ff' },
    { label: 'VIX', value: signals.vix, color: signals.vix > 55 ? '#00ff88' : signals.vix < 45 ? '#ff4444' : '#0066ff' },
    { label: 'Volume', value: signals.volume, color: signals.volume > 55 ? '#00ff88' : signals.volume < 45 ? '#ff4444' : '#0066ff' },
    { label: 'AI', value: signals.ai, color: signals.ai > 55 ? '#00ff88' : signals.ai < 45 ? '#ff4444' : '#0066ff' },
  ];
}