'use client';

import { useState } from 'react';

interface ConfigPanelProps {
  onSave?: (config: Record<string, string>) => void;
}

const DEFAULT_CONFIGS = [
  { key: 'TRADIER_API_KEY', label: 'Tradier API Key', placeholder: 'cXrs7bG6mG62tg30Iwr3soPwxhdU' },
  { key: 'FINNHUB_KEY', label: 'Finnhub Key', placeholder: 'd5qt5phr01qhn30hpbtgd5qt5phr01qhn30hpbu0' },
  { key: 'TWELVE_DATA_KEY', label: 'Twelve Data Key', placeholder: '781f2c12aa4b4010a0c79af63955f185' },
  { key: 'MANUS_FORGE_KEY', label: 'Manus Forge Key', placeholder: 'KNphBxsCVhJAwEuTTvpQFz' },
];

export default function ConfigPanel({ onSave }: ConfigPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});

  const handleSave = () => {
    if (onSave) onSave(values);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const maskedValue = (v: string) => {
    if (!v || v.length < 8) return '••••••••';
    return v.slice(0, 4) + '••••' + v.slice(-4);
  };

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-secondary"
        style={{ width: '100%', justifyContent: 'space-between' }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>⚙️</span> API Configuration
        </span>
        <span style={{ fontSize: 12 }}>{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="card-header">
            <span>🔐</span> API KEYS — VERCEL ENVIRONMENT VARIABLES
          </div>

          <div style={{ marginBottom: 16, padding: 12, background: '#fffbeb', border: '1px solid #ffd700', borderRadius: 8 }}>
            <div className="text-xs" style={{ color: '#92400e', lineHeight: 1.6 }}>
              ⚠️ These are stored locally in your browser. For production, set these in
              your <strong>Vercel Dashboard → Settings → Environment Variables</strong>.
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {DEFAULT_CONFIGS.map((cfg) => (
              <div key={cfg.key}>
                <label
                  className="text-xs"
                  style={{ display: 'block', fontWeight: 600, marginBottom: 4, color: '#666', letterSpacing: '0.05em' }}
                >
                  {cfg.label}
                </label>
                <input
                  type="password"
                  className="config-input"
                  placeholder={cfg.placeholder}
                  value={values[cfg.key] || ''}
                  onChange={(e) => setValues({ ...values, [cfg.key]: e.target.value })}
                  autoComplete="off"
                  spellCheck={false}
                />
                {values[cfg.key] && (
                  <div className="text-xs" style={{ color: '#00ff88', marginTop: 2 }}>
                    ✓ {maskedValue(values[cfg.key])} set
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1 }}>
              {saved ? '✓ Saved' : 'Save Config'}
            </button>
            <button
              onClick={() => setValues({})}
              className="btn btn-secondary"
            >
              Clear
            </button>
          </div>

          {/* Vercel instructions */}
          <div style={{ marginTop: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
            <div className="text-xs" style={{ fontWeight: 600, marginBottom: 8, color: '#666' }}>VERCEL SETUP</div>
            <div className="text-xs" style={{ color: '#666', lineHeight: 1.8, fontFamily: 'monospace' }}>
              1. Go to vercel.com/dashboard<br />
              2. Select your project<br />
              3. Settings → Environment Variables<br />
              4. Add each key above<br />
              5. Redeploy
            </div>
          </div>
        </div>
      )}
    </div>
  );
}