// VOS Block Art Formatter
// Light mode — white background, bull green, bear red, premium gold

export const VOS = {
  // Terminal box drawing chars
  TL: '╔', TR: '╗', BL: '╚', BR: '╝',
  H: '═', V: '║',
  LT: '╠', RT: '╣',

  colors: {
    bull: '#00ff88',
    bear: '#ff4444',
    premium: '#ffd700',
    info: '#0066ff',
    text: '#1a1a1a',
    muted: '#666666',
  },

  formatBox(lines: string[], title?: string): string {
    const width = 44;
    const top = title
      ? `${this.TL}${'═'.repeat(width - 2)}${this.TR}\n${this.V} ${title.padEnd(width - 2)} ${this.V}\n${this.LT}${'═'.repeat(width - 2)}${this.RT}`
      : `${this.TL}${'═'.repeat(width - 2)}${this.TR}`;

    const content = lines.map(l => `${this.V} ${l.padEnd(width - 2)} ${this.V}`).join('\n');
    const bottom = `${this.BL}${'═'.repeat(width - 2)}${this.BR}`;

    return `${top}\n${content}\n${bottom}`;
  },

  statusBox(data: {
    spy: number;
    spyChange: number;
    vix: number;
    vixChange: number;
    signal: string;
    confidence: number;
  }): string {
    const spyArrow = data.spyChange >= 0 ? '▲' : '▼';
    const spyColor = data.spyChange >= 0 ? this.colors.bull : this.colors.bear;
    const signalColor = data.signal === 'BUY' ? this.colors.bull : data.signal === 'SELL' ? this.colors.bear : this.colors.info;

    const lines = [
      `SPY: ${data.spy.toFixed(2)}  ${spyArrow} ${Math.abs(data.spyChange).toFixed(2)}%  VIX: ${data.vix.toFixed(2)}`,
      `Signal: ${data.signal}  Confidence: ${data.confidence}%`,
    ];

    return this.formatBox(lines, '📊 KAI SCALPER — LIVE STATUS');
  },

  predictionBox(data: {
    direction: string;
    confidence: number;
    target: number;
    timeframe: string;
    recommendation: string;
    reasoning: string;
  }): string {
    const dirColor = data.direction === 'UP' ? this.colors.bull : data.direction === 'DOWN' ? this.colors.bear : this.colors.info;
    const lines = [
      `Direction: ${data.direction}  (${data.confidence}%)`,
      `Target: $${data.target.toFixed(2)}  Timeframe: ${data.timeframe}`,
      `Recommendation: ${data.recommendation}`,
      `Reasoning: ${data.reasoning.substring(0, 40)}...`,
    ];
    return this.formatBox(lines, '🎯 AI PREDICTION');
  },

  pnlBox(data: { pnl: number; pnlPct: number; positions: number }): string {
    const pnlColor = data.pnl >= 0 ? this.colors.bull : this.colors.bear;
    const pnlSign = data.pnl >= 0 ? '+' : '';
    const lines = [
      `P&L: ${pnlSign}$${data.pnl.toFixed(2)} (${pnlSign}${data.pnlPct.toFixed(2)}%)`,
      `Open Positions: ${data.positions}`,
    ];
    return this.formatBox(lines, '💰 ACCOUNT STATUS');
  },

  // Rolling checklist for VOS output
  checklist(items: { done: boolean; text: string }[]): string {
    return items.map(i => i.done ? `[✓] ${i.text}` : `[ ] ${i.text}`).join('\n');
  },

  // Team signature
  teamSignature(models: string[], creditsSaved?: string): string {
    return [
      '┌─────────────────────────────────────────────────────────┐',
      `│  ＴＥＡＭ： ${models.join(' / ')}           │`,
      creditsSaved ? `│  ＣＲＥＤＩＴＳ ＳＡＶＥＤ： ${creditsSaved.padEnd(20)} │` : null,
      '└─────────────────────────────────────────────────────────┘',
    ].filter(Boolean).join('\n');
  },

  // Block labels
  block(label: string, style: 'RESEARCH' | 'ALERT' | 'SCHEMA' | 'COMPLETE' | 'DEPLOY'): string {
    const frames: Record<string, string[]> = {
      RESEARCH: ['┏━━━━━━━┓', `┃ ${label} ┃`, '┗━━━━━━━┛'],
      ALERT:    ['┌───────┐', `│ ${label} │`, '└───────┘'],
      SCHEMA:   ['┌───────┐', `│ ${label} │`, '└───────┘'],
      COMPLETE: ['▓▓▓▓▓▓▓▓', `▓ ${label} ▓`, '▓▓▓▓▓▓▓▓'],
      DEPLOY:   ['┏━━━━━━━┓', `┃ ${label} ┃`, '┗━━━━━━━┛'],
    };
    return frames[style].join('\n');
  },
};

export function formatCurrency(value: number, decimals = 2): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}$${Math.abs(value).toFixed(decimals)}`;
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'America/New_York',
  });
}

export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}