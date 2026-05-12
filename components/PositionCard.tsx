'use client';

import { Position } from '@/lib/tradier';

interface PositionCardProps {
  positions: Position[];
}

function formatCurrency(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}$${Math.abs(value).toFixed(2)}`;
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export default function PositionCard({ positions }: PositionCardProps) {
  const totalPnl = positions.reduce((sum, p) => sum + p.pnl, 0);
  const totalValue = positions.reduce((sum, p) => sum + p.marketValue, 0);
  const totalCost = positions.reduce((sum, p) => sum + p.costBasis, 0);
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

  if (positions.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <span>📋</span> POSITIONS
        </div>
        <div style={{ textAlign: 'center', padding: '32px 16px', color: '#999' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
          <div className="text-sm">No open positions</div>
          <div className="text-xs" style={{ marginTop: 4 }}>Place your first trade to see it here</div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>📋</span> POSITIONS
        </span>
        <span style={{ fontSize: 12, color: '#666' }}>{positions.length} open</span>
      </div>

      {/* Summary bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
        padding: '12px 16px',
        background: '#f5f5f5',
        borderRadius: 8,
        marginBottom: 16,
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>Market Value</div>
          <div className="text-sm" style={{ fontWeight: 600 }}>${totalValue.toFixed(2)}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>P&L</div>
          <div className="text-sm" style={{ fontWeight: 600, color: totalPnl >= 0 ? '#00ff88' : '#ff4444' }}>
            {formatCurrency(totalPnl)}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>Return</div>
          <div className="text-sm" style={{ fontWeight: 600, color: totalPnlPct >= 0 ? '#00ff88' : '#ff4444' }}>
            {formatPercent(totalPnlPct)}
          </div>
        </div>
      </div>

      {/* Position list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {positions.map((pos) => (
          <div
            key={pos.id}
            style={{
              padding: 14,
              background: '#fafafa',
              borderRadius: 8,
              border: '1px solid #eee',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 16 }}>{pos.symbol}</span>
                  {pos.optionDetails && (
                    <span className="badge badge-bull" style={{ fontSize: 10 }}>
                      {pos.optionDetails.type.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="text-xs" style={{ color: '#666', marginTop: 2 }}>
                  {pos.quantity} shares @ ${pos.costBasis / (pos.quantity || 1) * (pos.optionDetails ? 100 : 1) > 0 ? (pos.costBasis / (pos.quantity || 1) / (pos.optionDetails ? 100 : 1)).toFixed(2) : pos.currentPrice.toFixed(2)}
                  {pos.optionDetails && (
                    <span style={{ marginLeft: 8 }}>
                      Strike: ${pos.optionDetails.strike} | Exp: {pos.optionDetails.expiration}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, fontSize: 15, color: pos.pnl >= 0 ? '#00ff88' : '#ff4444' }}>
                  {formatCurrency(pos.pnl)}
                </div>
                <div className="text-xs" style={{ color: pos.pnlPct >= 0 ? '#00ff88' : '#ff4444' }}>
                  {formatPercent(pos.pnlPct)}
                </div>
              </div>
            </div>

            {/* Mini Greeks bar */}
            {pos.optionDetails && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 8,
                paddingTop: 8,
                borderTop: '1px solid #eee',
              }}>
                {[
                  { label: 'Delta', value: pos.optionDetails.delta },
                  { label: 'Gamma', value: pos.optionDetails.gamma },
                  { label: 'Theta', value: pos.optionDetails.theta },
                  { label: 'Vega', value: pos.optionDetails.vega },
                ].map(g => (
                  <div key={g.label} style={{ textAlign: 'center' }}>
                    <div className="text-xs" style={{ color: '#999' }}>{g.label}</div>
                    <div className="text-xs" style={{ fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                      {g.value.toFixed(3)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}