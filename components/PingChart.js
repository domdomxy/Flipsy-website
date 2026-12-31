'use client';
import { useState } from 'react';

const W = 1000, H = 240;
const clock = (at) => new Date(at * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function PingChart({ pings }) {
  const [hover, setHover] = useState(null);
  const values = pings.map((p) => p[1]);
  const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  const top = Math.max(100, Math.ceil((Math.max(...values) * 1.2) / 50) * 50);
  const x = (i) => (pings.length > 1 ? (i / (pings.length - 1)) * W : W / 2);
  const y = (ms) => H - (ms / top) * H;
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('');
  const shown = hover !== null && hover < pings.length ? hover : pings.length - 1;
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setHover(Math.min(pings.length - 1, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * (pings.length - 1)))));
  };

  return (
    <div className="chart">
      <dl>
        {[[hover === null ? 'Now' : clock(pings[shown][0]), values[shown]], ['Fastest', Math.min(...values)], ['Average', average], ['Slowest', Math.max(...values)]].map(([label, value], i) => (
          <div key={i}><dt>{label}</dt><dd>{value} <small>ms</small></dd></div>
        ))}
      </dl>
      <div className="plot">
        <div className="yaxis" aria-hidden="true"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
        <div className="area" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Ping over ${values.length} checks, average ${average} milliseconds`}>
            {[0, H / 2, H].map((at) => <line key={at} className="grid" x1="0" x2={W} y1={at} y2={at} />)}
            <path className="fill" d={`${line}L${x(values.length - 1)},${H}L${x(0)},${H}Z`} />
            <line className="avg" x1="0" x2={W} y1={y(average)} y2={y(average)} />
            <path className="line" d={line} />
          </svg>
          <i style={{ left: `${x(shown) / 10}%`, top: `${(y(values[shown]) / H) * 100}%` }} />
        </div>
      </div>
      <p className="chartfoot"><span>{clock(pings[0][0])}</span><span>Dashed line: average. Lower is better.</span><span>{clock(pings.at(-1)[0])}</span></p>
    </div>
  );
}
