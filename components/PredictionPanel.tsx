'use client';

import { PricePrediction } from '@/lib/prediction-engine';

interface PredictionPanelProps {
  prediction: PricePrediction | null;
}

function getSignalBarColor(value: number): string {
  if (value >= 65) return '#00ff88';
  if (value <= 35) return '#ff4444';
  return '#ffd700';
}

export default function PredictionPanel({ prediction }: PredictionPanelProps) {
  if (!prediction) {
    return (
      <div className="card">
        <div className="card-header">
          <span>🎯</span> AI PREDICTION
        </div>
        <div style={{ textAlign: 'center', padding: '24px 16px', color: '#999' }}>
          <div className="loading text-sm">Analyzing market data...</div>
        </div>
      </div>
    );
  }

  const dirColor = prediction.direction === 'UP' ? '#00ff88' : prediction.direction === 'DOWN' ? '#ff4444' : '#0066ff';
  const recColor = prediction.recommendation === 'BUY' ? '#00ff88' : prediction.recommendation === 'SELL' ? '#ff4444' : '#0066ff';

  const signalEntries = [
    { label: 'Momentum', value: prediction.signals.momentum },
    { label: 'Greeks', value: prediction.signals.greeks },
    { label: 'VIX', value: prediction.signals.vix },
    { label: 'Volume', value: prediction.signals.volume },
    { label: 'AI', value: prediction.signals.ai },
  ];

  return (
    <div className="card">
      <div className="card-header" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>🎯</span> AI PREDICTION
        </span>
        <span className="text-xs" style={{ color: '#666' }}>Composite: {prediction.composite.toFixed(0)}</span>
      </div>

      {/* Direction + Target */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div style={{ padding: 14, background: '#f5f5f5', borderRadius: 8 }}>
          <div className="text-xs" style={{ color: '#666', marginBottom: 4 }}>DIRECTION</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: dirColor }}>
            {prediction.direction}
          </div>
          <div className="text-xs" style={{ color: '#999', marginTop: 2 }}>
            Confidence: {prediction.confidence}%
          </div>
        </div>
        <div style={{ padding: 14, background: '#f5f5f5', borderRadius: 8 }}>
          <div className="text-xs" style={{ color: '#666', marginBottom: 4 }}>TARGET PRICE</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>${prediction.targetPrice.toFixed(2)}</div>
          <div className="text-xs" style={{ color: '#999', marginTop: 2 }}>
            Timeframe: {prediction.timeframe}
          </div>
        </div>
      </div>

      {/* Recommendation */}
      <div style={{
        padding: 12,
        background: recColor + '15',
        border: `1px solid ${recColor}40`,
        borderRadius: 8,
        marginBottom: 16,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>RECOMMENDATION</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: recColor }}>{prediction.recommendation}</div>
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: recColor }}>
          {prediction.recommendation === 'BUY' ? '▲' : prediction.recommendation === 'SELL' ? '▼' : '◆'}
        </div>
      </div>

      {/* Signal Breakdown */}
      <div style={{ marginBottom: 16 }}>
        <div className="text-xs" style={{ color: '#666', letterSpacing: '0.08em', marginBottom: 10 }}>SIGNAL BREAKDOWN</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {signalEntries.map((s) => (
            <div key={s.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span className="text-xs" style={{ fontWeight: 500 }}>{s.label}</span>
                <span className="text-xs" style={{ color: getSignalBarColor(s.value), fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                  {s.value.toFixed(0)}%
                </span>
              </div>
              <div style={{ height: 6, background: '#eee', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  width: `${s.value}%`,
                  height: '100%',
                  background: getSignalBarColor(s.value),
                  borderRadius: 3,
                  transition: 'width 0.5s ease',
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reasoning */}
      <div style={{
        padding: 12,
        background: '#fafafa',
        borderRadius: 8,
        border: '1px solid #eee',
      }}>
        <div className="text-xs" style={{ color: '#999', marginBottom: 4 }}>REASONING</div>
        <div className="text-sm" style={{ color: '#444', lineHeight: 1.6 }}>{prediction.reasoning}</div>
      </div>

      {/* VOS Prediction Box */}
      <div className="vos-block" style={{ marginTop: 16 }}>
{`╔══════════════════════════════════════════╗
║  🎯 AI PREDICTION ENGINE                 ║
╠══════════════════════════════════════════╣
║  Direction: ${prediction.direction}  Confidence: ${prediction.confidence}%  ║
║  Target: $${prediction.targetPrice.toFixed(2)}  ${prediction.timeframe}              ║
║  Recommendation: ${prediction.recommendation.padEnd(3)}  Composite: ${prediction.composite.toFixed(0)}    ║
╚══════════════════════════════════════════╝`}
      </div>
    </div>
  );
}