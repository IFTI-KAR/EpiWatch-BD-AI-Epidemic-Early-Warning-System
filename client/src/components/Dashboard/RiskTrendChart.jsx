import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { format, parseISO } from 'date-fns';

const LEVEL_COLORS = {
  LOW:      '#22d3ee',
  MODERATE: '#f59e0b',
  HIGH:     '#f97316',
  CRITICAL: '#ef4444',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const score = payload[0]?.value;
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-strong)',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 12,
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ color: '#00d4ff', fontWeight: 700, fontSize: 18 }}>
        {score?.toFixed(1)}<span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-secondary)' }}> /100</span>
      </div>
    </div>
  );
}

export default function RiskTrendChart({ history = [], height = 220 }) {
  const data = [...history]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((h) => ({
      date: format(parseISO(h.date), 'd MMM'),
      score: h.riskScore,
      level: h.riskLevel,
    }));

  const currentScore = data.at(-1)?.score ?? 0;
  const gradientColor = currentScore >= 75 ? '#ef4444'
    : currentScore >= 50 ? '#f97316'
    : currentScore >= 25 ? '#f59e0b'
    : '#22d3ee';

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={gradientColor} stopOpacity={0.35} />
              <stop offset="95%" stopColor={gradientColor} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval={4}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          {/* Threshold lines */}
          <ReferenceLine y={25} stroke="rgba(245,158,11,0.3)" strokeDasharray="4 4" label={{ value: 'MOD', position: 'right', fill: 'rgba(245,158,11,0.5)', fontSize: 9 }} />
          <ReferenceLine y={50} stroke="rgba(249,115,22,0.3)" strokeDasharray="4 4" label={{ value: 'HIGH', position: 'right', fill: 'rgba(249,115,22,0.5)', fontSize: 9 }} />
          <ReferenceLine y={75} stroke="rgba(239,68,68,0.4)" strokeDasharray="4 4" label={{ value: 'CRIT', position: 'right', fill: 'rgba(239,68,68,0.5)', fontSize: 9 }} />
          <Area
            type="monotone"
            dataKey="score"
            stroke={gradientColor}
            strokeWidth={2}
            fill="url(#riskGradient)"
            dot={false}
            activeDot={{ r: 4, fill: gradientColor }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
