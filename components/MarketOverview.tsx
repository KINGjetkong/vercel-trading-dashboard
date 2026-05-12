'use client';

import { MarketSnapshot } from '@/lib/market-data';

interface MarketOverviewProps {
  data: MarketSnapshot;
  marketOpen: boolean;
  tradingWindow: string;
  tradingWindowActive: boolean;
}

function fmt(value: number, decimals = 2): string {
  return value.toFixed(decimals);
}

export default function MarketOverview({ data, marketOpen, tradingWindow, tradingWindowActive }: MarketOverviewProps) {
  const spyUp = data.spy.change >= 0;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <span>📊</span> MARKET OVERVIEW
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className={`badge ${marketOpen ? 'badge-bull' : 'badge-bear'}`}>
            {marketOpen ? '● LIVE' : 'CLOSED'}
          </span>
          <span className={`badge ${tradingWindowActive ? 'badge-premium' : 'badge-wait'}`}>
            {tradingWindow}
          </span>
        </div>
      </div>

      {/* SPY Hero */}
      <div style={{
        padding: 20,
        background: '#f5f5f5',
        borderRadius: 12,
        marginBottom: 20,
        textAlign: 'center',
      }}>
        <div className="text-xs" style={{ color: '#666', letterSpacing: '0.1em', marginBottom: 4 }}>SPY</div>
        <div className="value-large" style={{ marginBottom: 4 }}>
          ${fmt(data.spy.price)}
        </div>
        <div className="value-change" style={{ color: spyUp ? '#00ff88' : '#ff4444' }}>
          {spyUp ? '▲' : '▼'} {Math.abs(data.spy.change).toFixed(2)} ({Math.abs(data.spy.changePct).toFixed(2)}%)
        </div>
      </div>

      {/* VIX + Volume row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div style={{ padding: 14, background: '#fafafa', borderRadius: 8, border: '1px solid #eee' }}>
          <div className="text-xs" style={{ color: '#666', marginBottom: 4 }}>VIX</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{fmt(data.vix.price)}</div>
          <div style={{ fontSize: 12, color: data.vix.change >= 0 ? '#ff4444' : '#00ff88', fontWeight: 500 }}>
            {data.vix.change >= 0 ? '▲' : '▼'} {Math.abs(data.vix.changePct).toFixed(2)}%
          </div>
        </div>
        <div style={{ padding: 14, background: '#fafafa', borderRadius: 8, border: '1px solid #eee' }}>
          <div className="text-xs" style={{ color: '#666', marginBottom: 4 }}>VOLUME</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{fmt(data.spy.volume / 1_000_000, 1)}M</div>
          <div style={{ fontSize: 12, color: '#666', fontWeight: 500 }}>
            {fmt(data.spy.volume / data.spy.avgVolume, 2)}x avg
          </div>
        </div>
      </div>

      {/* Greeks */}
      <div style={{ marginBottom: 16 }}>
        <div className="text-xs" style={{ color: '#666', letterSpacing: '0.08em', marginBottom: 8 }}>GREEKS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          {[
            { label: 'IV', value: data.greeks.iv, suffix: '%' },
            { label: 'Delta', value: data.greeks.delta },
            { label: 'Gamma', value: data.greeks.gamma },
            { label: 'Theta', value: data.greeks.theta, neg: true },
            { label: 'Vega', value: data.greeks.vega },
          ].map(g => (
            <div key={g.label} style={{ textAlign: 'center', padding: '8px 4px', background: '#fafafa', borderRadius: 6 }}>
              <div className="text-xs" style={{ color: '#999' }}>{g.label}</div>
              <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {g.neg && g.value < 0 ? '-' : ''}{Math.abs(g.value).toFixed(2)}{g.suffix || ''}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Technical */}
      <div>
        <div className="text-xs" style={{ color: '#666', letterSpacing: '0.08em', marginBottom: 8 }}>TECHNICAL</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {[
            { label: 'RSI (14)', value: data.technical.rsi },
            { label: 'EMA 20', value: data.technical.ema20 },
            { label: 'EMA 50', value: data.technical.ema50 },
          ].map(t => (
            <div key={t.label} style={{ textAlign: 'center', padding: '8px 4px', background: '#fafafa', borderRadius: 6 }}>
              <div className="text-xs" style={{ color: '#999' }}>{t.label}</div>
              <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {t.value.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 6 }}>
          {[
            { label: 'MACD', value: data.technical.macd },
            { label: 'Signal', value: data.technical.signal },
            { label: 'VWAP', value: data.technical.vwap },
          ].map(t => (
            <div key={t.label} style={{ textAlign: 'center', padding: '8px 4px', background: '#fafafa', borderRadius: 6 }}>
              <div className="text-xs" style={{ color: '#999' }}>{t.label}</div>
              <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: t.value > 0 ? '#00ff88' : t.value < 0 ? '#ff4444' : '#1a1a1a' }}>
                {t.value.toFixed(3)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* VOS Block Art Terminal */}
      <div style={{ marginTop: 16 }}>
        <div className="vos-block">
{`╔══════════════════════════════════════════╗
║  📊 KAI SCALPER — LIVE STATUS            ║
╠══════════════════════════════════════════╣
║  SPY: ${fmt(data.spy.price)}  ${spyUp ? '▲' : '▼'} ${Math.abs(data.spy.changePct).toFixed(2)}%  VIX: ${fmt(data.vix.price)}  ║
║  Signal: ACTIVE  Confidence: --%         ║
╚══════════════════════════════════════════╝`}
        </div>
      </div>
    </div>
  );
}