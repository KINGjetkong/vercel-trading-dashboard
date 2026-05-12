// Manus Forge AI Decision Maker
// Uses Manus Forge built-in key for Kai Catalyst persona

export interface ManusDecision {
  decision: 'BUY' | 'WAIT' | 'SELL';
  confidence: number;
  reasoning: string;
}

const MANUS_FORGE_KEY = process.env.MANUS_FORGE_KEY || 'KNphBxsCVhJAwEuTTvpQFz';
const MANUS_BASE_URL = process.env.MANUS_FORGE_URL || 'https://forge.manus.ai';

export async function getManusDecision(context: {
  vix: number;
  vixChange: number;
  spyPrice: number;
  spyChange: number;
  volumeRatio: number;
  accountPnl: number;
  positions: number;
  time: string;
  rsi: number;
  macd: number;
}): Promise<ManusDecision> {
  // If no key configured, use heuristic fallback
  if (!MANUS_FORGE_KEY || MANUS_FORGE_KEY === 'KNphBxsCVhJAwEuTTvpQFz-placeholder') {
    return getHeuristicDecision(context);
  }

  try {
    const response = await fetch(`${MANUS_BASE_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MANUS_FORGE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'manus',
        messages: [
          {
            role: 'system',
            content: 'You are Kai Catalyst, a defensive 0DTE SPY scalping AI. You analyze market data and respond with a single-word BUY/WAIT/SELL decision, confidence 0-100, and one sentence reasoning. Format: DECISION:|CONFIDENCE:|REASONING',
          },
          {
            role: 'user',
            content: `VIX=${context.vix.toFixed(2)} (${context.vixChange >= 0 ? '+' : ''}${context.vixChange.toFixed(2)}%), SPY=${context.spyPrice.toFixed(2)} (${context.spyChange >= 0 ? '+' : ''}${context.spyChange.toFixed(2)}%), Volume=${context.volumeRatio.toFixed(1)}x avg, Account P&L=${context.accountPnl >= 0 ? '+' : ''}${context.accountPnl.toFixed(2)}%, Open positions=${context.positions}, Time=${context.time}, RSI=${context.rsi.toFixed(1)}, MACD=${context.macd.toFixed(3)}`,
          },
        ],
        max_tokens: 100,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      throw new Error(`Manus Forge error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    // Parse DECISION:|CONFIDENCE:|REASONING format
    const parts = content.split('|').map((s: string) => s.trim());
    if (parts.length >= 3) {
      const decision = parts[0].toUpperCase();
      const confidence = parseInt(parts[1], 10);
      const reasoning = parts[2];

      if (['BUY', 'WAIT', 'SELL'].includes(decision) && !isNaN(confidence)) {
        return {
          decision: decision as 'BUY' | 'WAIT' | 'SELL',
          confidence: Math.min(100, Math.max(0, confidence)),
          reasoning: reasoning || 'No reasoning provided',
        };
      }
    }

    // Fallback parsing
    return parseFlexibleResponse(content, context);
  } catch (error) {
    console.error('Manus Forge error:', error);
    return getHeuristicDecision(context);
  }
}

function parseFlexibleResponse(content: string, context: any): ManusDecision {
  const upper = content.toUpperCase();

  if (upper.includes('BUY') && !upper.includes('SELL')) {
    const confidence = extractConfidence(content);
    return { decision: 'BUY', confidence, reasoning: 'Manus Forge detected bullish momentum' };
  }
  if (upper.includes('SELL')) {
    const confidence = extractConfidence(content);
    return { decision: 'SELL', confidence, reasoning: 'Manus Forge detected bearish pressure' };
  }

  return { decision: 'WAIT', confidence: 50, reasoning: 'Manus Forge unclear — defaulting to WAIT' };
}

function extractConfidence(text: string): number {
  const match = text.match(/(\d{1,3})/);
  return match ? Math.min(100, parseInt(match[1], 10)) : 50;
}

function getHeuristicDecision(context: {
  vix: number;
  vixChange: number;
  spyChange: number;
  volumeRatio: number;
  accountPnl: number;
  rsi: number;
  macd: number;
}): ManusDecision {
  // Defensive heuristic when Manus Forge is unavailable
  let score = 50;

  // VIX impact (lower VIX = better for calls)
  if (context.vix < 15) score += 10;
  else if (context.vix > 25) score -= 15;
  else if (context.vix > 20) score -= 5;

  if (context.vixChange > 5) score -= 10; // VIX spiking = danger

  // SPY momentum
  if (context.spyChange > 0.5) score += 15;
  else if (context.spyChange > 0.2) score += 8;
  else if (context.spyChange < -0.5) score -= 15;
  else if (context.spyChange < -0.2) score -= 8;

  // Volume
  if (context.volumeRatio > 1.5) score += 5;
  else if (context.volumeRatio < 0.7) score -= 5;

  // RSI
  if (context.rsi > 70) score -= 10; // Overbought
  else if (context.rsi < 30) score += 10; // Oversold

  // MACD
  if (context.macd > 0.3) score += 10;
  else if (context.macd < -0.3) score -= 10;

  // Clamp
  score = Math.min(95, Math.max(15, score));

  const decision = score >= 60 ? 'BUY' : score <= 40 ? 'SELL' : 'WAIT';
  const reasoning = `Heuristic fallback — VIX=${context.vix.toFixed(1)}, SPY=${context.spyChange >= 0 ? '+' : ''}${context.spyChange.toFixed(2)}%, RSI=${context.rsi.toFixed(0)}`;

  return { decision, confidence: score, reasoning };
}