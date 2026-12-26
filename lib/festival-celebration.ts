'use client';

/**
 * Lightweight medieval festival celebration:
 * - Tiny warm sparkler fireworks (canvas-confetti in gold, crimson, emerald, ivory)
 * - Tiny floating medieval festival balloons / lanterns rising gently across the viewport
 */

const FESTIVAL_COLORS = ['#f59e0b', '#fbbf24', '#ef4444', '#10b981', '#fef3c7'];

function spawnFestivalBalloons(count: number) {
  if (typeof document === 'undefined') return;

  const styleId = 'thrivehaven-festival-balloon-keyframes';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes thFestivalRise {
        0% { transform: translateY(0) translateX(0) scale(0.85); opacity: 0; }
        12% { opacity: 0.95; }
        80% { opacity: 0.9; }
        100% { transform: translateY(-72vh) translateX(var(--th-drift, 14px)) scale(1.02); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  const container = document.createElement('div');
  container.style.cssText =
    'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9999;';

  for (let i = 0; i < count; i += 1) {
    const color = FESTIVAL_COLORS[i % FESTIVAL_COLORS.length] || '#f59e0b';
    const leftPct = 12 + Math.random() * 76;
    const drift = `${Math.round((Math.random() - 0.5) * 44)}px`;
    const duration = (2.1 + Math.random() * 1.0).toFixed(2);
    const delay = (Math.random() * 0.45).toFixed(2);

    const wrap = document.createElement('div');
    wrap.style.cssText = `
      position:absolute;
      bottom:-36px;
      left:${leftPct}%;
      --th-drift:${drift};
      animation:thFestivalRise ${duration}s ease-out ${delay}s forwards;
      filter:drop-shadow(0 3px 6px rgba(0,0,0,0.45));
    `;
    wrap.innerHTML = `
      <svg width="24" height="36" viewBox="0 0 24 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="12" cy="11" rx="8.5" ry="10" fill="${color}" fill-opacity="0.92" stroke="#fef3c7" stroke-width="1"/>
        <ellipse cx="9.2" cy="8" rx="2.1" ry="3.2" fill="#ffffff" fill-opacity="0.38"/>
        <polygon points="10,21 14,21 12,23.5" fill="${color}"/>
        <path d="M12 23.5 Q 10.5 28 12.5 34" stroke="#fcd34d" stroke-width="1" stroke-linecap="round" fill="none"/>
      </svg>
    `;
    container.appendChild(wrap);
  }

  document.body.appendChild(container);
  window.setTimeout(() => {
    container.remove();
  }, 3800);
}

export function triggerFestivalBurst(intensity: 'small' | 'grand' = 'small') {
  if (typeof window === 'undefined') return;

  spawnFestivalBalloons(intensity === 'grand' ? 10 : 6);

  import('canvas-confetti')
    .then(({ default: confetti }) => {
      const base = {
        colors: FESTIVAL_COLORS,
        ticks: 140,
        scalar: 0.75,
        gravity: 0.9,
        zIndex: 9998,
      };

      if (intensity === 'grand') {
        confetti({
          ...base,
          particleCount: 32,
          spread: 60,
          origin: { x: 0.28, y: 0.58 },
        });
        window.setTimeout(() => {
          confetti({
            ...base,
            particleCount: 36,
            spread: 65,
            origin: { x: 0.72, y: 0.52 },
          });
        }, 220);
        window.setTimeout(() => {
          confetti({
            ...base,
            particleCount: 28,
            spread: 55,
            origin: { x: 0.5, y: 0.42 },
          });
        }, 440);
      } else {
        confetti({
          ...base,
          particleCount: 24,
          spread: 52,
          origin: { x: 0.5, y: 0.62 },
        });
      }
    })
    .catch(() => {});
}
