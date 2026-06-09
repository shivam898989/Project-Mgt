import { useEffect, useState } from 'react';

/**
 * Animated stat card with count-up effect
 * Used on the dashboard for key metrics
 */
export default function StatCard({ icon, label, value, color }) {
  const [displayValue, setDisplayValue] = useState(0);

  // Animate the number counting up
  useEffect(() => {
    if (typeof value !== 'number') {
      setDisplayValue(value);
      return;
    }

    let start = 0;
    const end = value;
    if (end === 0) { setDisplayValue(0); return; }

    const duration = 600;
    const stepTime = Math.max(Math.floor(duration / end), 20);
    const timer = setInterval(() => {
      start += 1;
      setDisplayValue(start);
      if (start >= end) clearInterval(timer);
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="glass-card" style={{ padding: 'var(--space-lg)', animation: 'slideUp 400ms ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-md)',
          background: `${color}20`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: color,
          flexShrink: 0,
        }}>
          {icon}
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '2px' }}>{label}</div>
          <div style={{
            fontSize: '1.8rem',
            fontWeight: '700',
            color: 'var(--text-primary)',
            lineHeight: 1,
            animation: 'countUp 400ms ease',
          }}>
            {displayValue}
          </div>
        </div>
      </div>
    </div>
  );
}
