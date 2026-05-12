'use client';

import { useState, useEffect, useCallback } from 'react';
import MarketOverview from './MarketOverview';
import SignalMeter from './SignalMeter';
import PositionCard from './PositionCard';
import PredictionPanel from './PredictionPanel';
import ConfigPanel from './ConfigPanel';
import { MarketSnapshot } from '@/lib/market-data';
import { Position } from '@/lib/tradier';
import { PricePrediction } from '@/lib/prediction-engine';

interface StatusData {
  marketOpen: boolean;
  tradingWindow: string;
  tradingWindowActive: boolean;
  data: {
    spy: number;
    spyChange: number;
    spyChangePct: number;
    vix: number;
    vixChange: number;
    volumeRatio: number;
    technical: any;
    greeks: any;
  };
}

interface SignalData {
  signal: string;
  confidence: number;
  prediction: PricePrediction;
  rawSignals: any;
}

interface PositionData {
  positions: Position[];
  account: any;
  summary: { totalPnl: number; totalPnlPct: number; positionCount: number };
}

export default function Dashboard() {
  const [marketData, setMarketData] = useState<MarketSnapshot | null>(null);
  const [statusData, setStatusData] = useState<StatusData | null>(null);
  const [signalData, setSignalData] = useState<SignalData | null>(null);
  const [positionData, setPositionData] = useState<PositionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const [statusRes, signalRes, posRes] = await Promise.all([
        fetch('/api/status'),
        fetch('/api/signals'),
        fetch('/api/positions'),
      ]);

      const [s, sig, p] = await Promise.all([statusRes.json(), signalRes.json(), posRes.json()]);

      setStatusData(s);
      setSignalData(sig);
      setPositionData(p);
      setError(null);

      // Build market snapshot from status response
      if (s?.data) {
        setMarketData({
          spy: {
            price: s.data.spy,
            change: s.data.spyChange,
            changePct: s.data.spyChangePct,
            volume: 0,
            avgVolume: 80_000_000,
          },
          vix: {
            price: s.data.vix,
            change: s.data.vixChange,
            changePct: s.data.vixChange,
          },
          greeks: s.data.greeks,
          technical: s.data.technical,
          timestamp: Date.now(),
        });
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30_000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [fetchAll]);

  useEffect(() => {
    if (statusData || signalData) {
      const now = new Date();
      setLastUpdate(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }
  }, [statusData, signalData]);

  const recommendation = signalData?.prediction?.recommendation as 'BUY' | 'WAIT' | 'SELL' | undefined;
  const confidence = signalData?.confidence || 50;

  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      {/* Header */}
      <div className="page-header">
        <div className="container" style={{ maxWidth: 1200, padding: 0 }}>
          <h1>
            <span>📊</span>
            <span style={{ fontFamily: 'Inter, sans-serif' }}>Kai Scalper</span>
            <span className="badge badge-bull" style={{ fontSize: 11, letterSpacing: '0.05em' }}>0DTE</span>
          </h1>
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            {statusData && (
              <>
                <span className="text-xs" style={{ color: '#666' }}>
                  {statusData.marketOpen ? '● LIVE' : '○ CLOSED'}
                </span>
                <span className="text-xs" style={{ color: '#666' }}>|</span>
                <span className="text-xs" style={{ color: '#666' }}>
                  {statusData.tradingWindow}
                </span>
              </>
            )}
            <span className="text-xs" style={{ color: '#666' }}>|</span>
            <span className="text-xs timestamp">
              Updated {lastUpdate} ET
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
              <div className="text-sm loading">Loading market data...</div>
            </div>
          )}

          {error && (
            <div style={{ padding: 16, background: '#fff5f5', border: '1px solid #ff4444', borderRadius: 8, marginBottom: 16 }}>
              <span style={{ color: '#ff4444' }}>⚠️ {error}</span>
            </div>
          )}

          {!loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Top row: Market Overview + Signal Meter */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
                {marketData && statusData && (
                  <MarketOverview
                    data={marketData}
                    marketOpen={statusData.marketOpen}
                    tradingWindow={statusData.tradingWindow}
                    tradingWindowActive={statusData.tradingWindowActive}
                  />
                )}
                <SignalMeter
                  confidence={confidence}
                  recommendation={recommendation || 'WAIT'}
                />
              </div>

              {/* Middle row: Prediction + Account */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
                <PredictionPanel prediction={signalData?.prediction || null} />

                {/* Account Summary Card */}
                <div className="card">
                  <div className="card-header">
                    <span>💼</span> ACCOUNT SUMMARY
                  </div>
                  {positionData?.account ? (
                    <div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                        <div>
                          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>Portfolio Value</div>
                          <div style={{ fontSize: 20, fontWeight: 700 }}>
                            ${positionData.account.portfolioValue?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>Day P&L</div>
                          <div style={{
                            fontSize: 20,
                            fontWeight: 700,
                            color: positionData.summary?.totalPnl >= 0 ? '#00ff88' : '#ff4444',
                          }}>
                            {positionData.summary?.totalPnl >= 0 ? '+' : ''}{positionData.summary?.totalPnl?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>Buying Power</div>
                          <div style={{ fontSize: 16, fontWeight: 600 }}>
                            ${positionData.account.buyingPower?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs" style={{ color: '#666', marginBottom: 2 }}>Cash</div>
                          <div style={{ fontSize: 16, fontWeight: 600 }}>
                            ${positionData.account.cash?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                      </div>

                      <div className="vos-block">
{`╔══════════════════════════════════════════╗
║  💰 ACCOUNT STATUS                       ║
╠══════════════════════════════════════════╣
║  Total P&L: ${positionData.summary?.totalPnl >= 0 ? '+' : ''}$${positionData.summary?.totalPnl?.toFixed(2) || '0.00'} (${positionData.summary?.totalPnlPct >= 0 ? '+' : ''}${positionData.summary?.totalPnlPct?.toFixed(2) || '0.00'}%)      ║
║  Positions: ${(positionData.summary?.positionCount || 0).toString().padEnd(4)}  Account: ${(positionData.account.accountId || 'N/A').toString().slice(-6).padEnd(6)}    ║
╚══════════════════════════════════════════╝`}
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: 24, color: '#999' }}>
                      <div className="text-sm">Loading account data...</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Positions */}
              <PositionCard positions={positionData?.positions || []} />

              {/* Config Panel */}
              <ConfigPanel />

              {/* Footer */}
              <div style={{ textAlign: 'center', padding: '24px 16px', borderTop: '1px solid #eee' }}>
                <div className="text-xs" style={{ color: '#999', fontFamily: 'monospace' }}>
                  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 12 }}>
                  <span className="text-xs" style={{ color: '#999' }}>Kai Scalper v1.0</span>
                  <span className="text-xs" style={{ color: '#999' }}>·</span>
                  <span className="text-xs" style={{ color: '#999' }}>Powered by Manus Forge AI</span>
                  <span className="text-xs" style={{ color: '#999' }}>·</span>
                  <span className="text-xs" style={{ color: '#999' }}>JetSetFly</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}