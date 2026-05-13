import { useEffect, useRef, useState } from 'react';

export default function GraphVisualizer({
  simulationResult,
  currentStep,
  diskSize,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setDims({
          w: containerRef.current.offsetWidth,
          h: containerRef.current.offsetHeight,
        });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const order = simulationResult?.order || [];
  const visibleOrder = order.slice(0, currentStep + 1);

  // Draw on canvas for smooth rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dims.w <= 0 || dims.h <= 0 || !diskSize) return;

    const chartAreaH = dims.h - 60;
    const dpr = window.devicePixelRatio || 1;
    const w = dims.w - 32;
    const h = chartAreaH;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const padL = 50, padR = 24, padT = 20, padB = 36;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;

    if (chartW <= 0 || chartH <= 0) return;

    const totalSteps = Math.max(order.length - 1, 1);
    const toX = (i) => padL + (i / totalSteps) * chartW;
    const toY = (pos) => padT + ((diskSize - 1 - pos) / (diskSize - 1)) * chartH;

    // ---- Background grid ----
    const yTickCount = Math.min(8, diskSize);
    for (let i = 0; i <= yTickCount; i++) {
      const val = Math.round((i / yTickCount) * (diskSize - 1));
      const y = toY(val);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.strokeStyle = 'rgba(42, 42, 58, 0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Y label
      ctx.font = '10px monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.fillText(val.toString(), padL - 8, y);
    }

    // X grid lines
    for (let i = 0; i <= totalSteps; i++) {
      const x = toX(i);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + chartH);
      ctx.strokeStyle = 'rgba(42, 42, 58, 0.3)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      if (i <= currentStep || visibleOrder.length === order.length) {
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = i < visibleOrder.length ? 'rgba(148, 163, 184, 0.6)' : 'rgba(148, 163, 184, 0.2)';
        ctx.fillText(i.toString(), x, padT + chartH + 6);
      }
    }

    // ---- Axes ----
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + chartH);
    ctx.lineTo(padL + chartW, padT + chartH);
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // ---- Axis labels ----
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.fillText('Step Index', padL + chartW / 2, padT + chartH + 28);

    ctx.save();
    ctx.translate(12, padT + chartH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Disk Position', 0, 0);
    ctx.restore();

    if (visibleOrder.length === 0) return;

    // ---- Build points ----
    const points = visibleOrder.map((pos, i) => ({ x: toX(i), y: toY(pos), pos }));

    // ---- Gradient fill under line ----
    if (points.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.lineTo(points[points.length - 1].x, padT + chartH);
      ctx.lineTo(points[0].x, padT + chartH);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
      fillGrad.addColorStop(0, 'rgba(6, 182, 212, 0.12)');
      fillGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.06)');
      fillGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = fillGrad;
      ctx.fill();
    }

    // ---- Line segments (color coded) ----
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const p = points[i];
      const forward = p.pos > prev.pos;
      const jumpDist = Math.abs(p.pos - prev.pos);
      const jump = jumpDist > diskSize / 2;

      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(p.x, p.y);

      if (jump) {
        ctx.strokeStyle = '#a78bfa';
        ctx.setLineDash([5, 3]);
      } else {
        ctx.strokeStyle = forward ? '#34d399' : '#fb7185';
        ctx.setLineDash([]);
      }
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // ---- Dots ----
    points.forEach((p, i) => {
      const isLast = i === points.length - 1;
      const radius = isLast ? 6 : 4;

      // Glow for current
      if (isLast) {
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 16);
        glow.addColorStop(0, 'rgba(34, 211, 238, 0.4)');
        glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(p.x - 16, p.y - 16, 32, 32);
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isLast ? '#22d3ee' : i === 0 ? '#a78bfa' : '#8b5cf6';
      ctx.fill();
      ctx.strokeStyle = isLast ? '#06b6d4' : '#7c3aed';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Value label at start and end
      if (i === 0 || isLast) {
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = isLast ? '#22d3ee' : '#a78bfa';
        ctx.fillText(p.pos.toString(), p.x, p.y - 10);
      }
    });

    // ---- Ghost points for future steps ----
    if (visibleOrder.length < order.length) {
      for (let i = visibleOrder.length; i < order.length; i++) {
        const x = toX(i);
        const y = toY(order[i]);
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(100, 116, 139, 0.2)';
        ctx.fill();
      }
    }
  }, [dims, order, visibleOrder, currentStep, diskSize]);

  return (
    <div className="bg-dark-800 border border-dark-600 rounded-2xl p-4 relative overflow-hidden" ref={containerRef} style={{ height: '420px' }}>
      {/* Background effects */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-violet-500/5 rounded-full blur-3xl" />
        <div className="absolute top-0 right-1/4 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 h-full flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-violet-400 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            Head Movement Graph
          </h2>
          {/* Legend */}
          <div className="flex items-center gap-3 text-[10px] text-gray-400">
            <div className="flex items-center gap-1">
              <span className="w-4 h-0.5 bg-emerald-400 rounded-full" /> Forward
            </div>
            <div className="flex items-center gap-1">
              <span className="w-4 h-0.5 bg-rose-400 rounded-full" /> Reverse
            </div>
            <div className="flex items-center gap-1">
              <span className="w-4 h-0.5 border-t border-dashed border-violet-400" /> Jump
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0">
          {(!diskSize || visibleOrder.length === 0) ? (
            <div className="flex items-center justify-center h-full text-gray-600 text-sm">
              <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-2 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
                Start simulation to see graph
              </div>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
