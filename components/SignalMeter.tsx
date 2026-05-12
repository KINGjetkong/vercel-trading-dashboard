'use client';

import { useEffect, useState } from 'react';

interface SignalMeterProps {
  confidence: number;
  recommendation: 'BUY' | 'WAIT' | 'SELL';
}

export default function SignalMeter({ confidence, recommendation }: SignalMeterProps) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(confidence), 100);
    return () => clearTimeout(timer);
  }, [confidence]);

  const colorClass = recommendation === 'BUY' ? 'buy' : recommendation === 'SELL' ? 'sell' : 'wait';
  const color = recommendation === 'BUY' ? '#00ff88' : recommendation === 'SELL' ? '#ff4444' : '#0066ff';

  const segments = [
    { label: 'STRONG SELL', range: [0, 20], color: '#ff4444' },
    { label: 'SELL', range: [20, 40], color: '#ff6b6b' },
    { label: 'WAIT', range: [40, 60], color: '#ffd700' },
    { label: 'BUY', range: [60, 80], color: '#69db7c' },
    { label: 'STRONG BUY', range: [80, 100], color: '#00ff88' },
  ];

  const currentSegment = segments.find(s => confidence >= s.range[0] && confidence < s.range[1])
    || segments[segments.length - 1];

  return (
    <div className="card">
      <div className="card-header">
        <span>📡</span> SIGNAL METER
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span className="text-2xl" style={{ color }}>{recommendation}</span>
          <span className="text-2xl" style={{ color, fontVariantNumeric: 'tabular-nums' }}>{confidence}%</span>
        </div>

        <div style={{ height: 12, background: '#f0f0f0', borderRadius: 6, overflow: 'hidden', position: 'relative' }}>
          <div
            style={{
              width: `${animated}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${color}88 0%, ${color} 100%)`,
              borderRadius: 6,
              transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
        {segments.map((seg) => {
          const isActive = confidence >= seg.range[0] && confidence < seg.range[1];
          return (
            <div
              key={seg.label}
              style={{
                padding: '6px 4px',
                borderRadius: 6,
                textAlign: 'center',
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.05em',
                background: isActive ? seg.color + '20' : 'transparent',
                border: `1px solid ${isActive ? seg.color : '#e0e0e0'}`,
                color: isActive ? seg.color : '#999',
              }}
            >
              {seg.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}