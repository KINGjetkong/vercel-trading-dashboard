// GET /api/positions — open positions + account summary
import { NextResponse } from 'next/server';
import { getPositions, getAccountSummary } from '@/lib/tradier';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [positions, account] = await Promise.all([
      getPositions(),
      getAccountSummary(),
    ]);

    const totalPnl = positions.reduce((sum, p) => sum + p.pnl, 0);
    const totalPnlPct = positions.length > 0
      ? (totalPnl / positions.reduce((sum, p) => sum + p.costBasis, 0)) * 100
      : 0;

    return NextResponse.json({
      status: 'ok',
      timestamp: Date.now(),
      positions,
      account,
      summary: {
        totalPnl,
        totalPnlPct,
        positionCount: positions.length,
      },
    });
  } catch (error) {
    return NextResponse.json({ status: 'error', message: String(error) }, { status: 500 });
  }
}