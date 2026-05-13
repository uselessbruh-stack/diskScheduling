import { useEffect, useRef, useState, useMemo } from 'react';

export default function DiskVisualizer({
  diskSize,
  requests,
  simulationResult,
  currentStep,
  animatingPosition,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const rotationRef = useRef(0);
  const rafRef = useRef(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        const w = containerRef.current.offsetWidth;
        const s = Math.min(w - 40, 520);
        setSize(s);
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const steps = simulationResult?.steps || [];
  const order = simulationResult?.order || [];
  const completedSteps = steps.slice(0, currentStep);
  const headPos = animatingPosition !== null
    ? animatingPosition
    : currentStep > 0
      ? order[currentStep] ?? order[order.length - 1]
      : order[0] ?? 0;

  const isMoving = animatingPosition !== null;

  // Continuous rotation animation
  useEffect(() => {
    let lastTime = performance.now();
    const spin = (time) => {
      const dt = time - lastTime;
      lastTime = time;
      const speed = isMoving ? 0.04 : 0.005;
      rotationRef.current = (rotationRef.current + dt * speed) % 360;
      rafRef.current = requestAnimationFrame(spin);
    };
    rafRef.current = requestAnimationFrame(spin);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isMoving]);

  // Draw on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size <= 0 || !diskSize) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const outerR = size / 2 - 20;
      const innerR = outerR * 0.18;
      const rot = (rotationRef.current * Math.PI) / 180;

      // ---- Outer glow ----
      const glowGrad = ctx.createRadialGradient(cx, cy, outerR * 0.8, cx, cy, outerR + 15);
      glowGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
      glowGrad.addColorStop(0.7, 'rgba(6, 182, 212, 0.04)');
      glowGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, size, size);

      // ---- Disk platter (concentric rings) ----
      for (let i = 6; i >= 0; i--) {
        const r = innerR + ((outerR - innerR) * i) / 6;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        const shade = 18 + i * 3;
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade + 8})`;
        ctx.fill();
      }

      // ---- Track rings ----
      const trackCount = Math.min(diskSize, 20);
      const trackInterval = Math.max(1, Math.floor((diskSize - 1) / trackCount));
      for (let t = 0; t < diskSize; t += trackInterval) {
        const frac = t / (diskSize - 1);
        const r = innerR + (outerR - innerR) * frac;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.12)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // ---- Sector lines (rotating) ----
      const sectors = 12;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      for (let i = 0; i < sectors; i++) {
        const angle = (i / sectors) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
        ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.08)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      ctx.restore();

      // ---- Track labels around the edge ----
      const labelTicks = [];
      const labelCount = Math.min(diskSize, 10);
      const labelInterval = Math.max(1, Math.floor((diskSize - 1) / labelCount));
      for (let i = 0; i < diskSize; i += labelInterval) labelTicks.push(i);
      if (labelTicks[labelTicks.length - 1] !== diskSize - 1) labelTicks.push(diskSize - 1);

      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      labelTicks.forEach((t) => {
        const frac = t / (diskSize - 1);
        const angle = -Math.PI / 2 + frac * Math.PI * 2;
        const lr = outerR + 12;
        const lx = cx + Math.cos(angle) * lr;
        const ly = cy + Math.sin(angle) * lr;
        ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.fillText(t.toString(), lx, ly);
      });

      // ---- Request positions on disk ----
      (requests || []).forEach((r) => {
        const frac = r / (diskSize - 1);
        const trackR = innerR + (outerR - innerR) * frac;
        const angle = -Math.PI / 2 + frac * Math.PI * 2 + rot;
        const rx = cx + Math.cos(angle) * trackR;
        const ry = cy + Math.sin(angle) * trackR;
        const served = order.slice(0, currentStep + 1).includes(r);

        // Glow
        const grd = ctx.createRadialGradient(rx, ry, 0, rx, ry, 8);
        grd.addColorStop(0, served ? 'rgba(52, 211, 153, 0.4)' : 'rgba(251, 191, 36, 0.4)');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(rx - 8, ry - 8, 16, 16);

        ctx.beginPath();
        ctx.arc(rx, ry, 4, 0, Math.PI * 2);
        ctx.fillStyle = served ? '#34d399' : '#fbbf24';
        ctx.fill();
        ctx.strokeStyle = served ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // ---- Movement trails ----
      completedSteps.forEach((step, i) => {
        const fromFrac = step.from / (diskSize - 1);
        const toFrac = step.to / (diskSize - 1);
        const fromR = innerR + (outerR - innerR) * fromFrac;
        const toR = innerR + (outerR - innerR) * toFrac;
        const fromAngle = -Math.PI / 2 + fromFrac * Math.PI * 2;
        const toAngle = -Math.PI / 2 + toFrac * Math.PI * 2;

        const x1 = cx + Math.cos(fromAngle) * fromR;
        const y1 = cy + Math.sin(fromAngle) * fromR;
        const x2 = cx + Math.cos(toAngle) * toR;
        const y2 = cy + Math.sin(toAngle) * toR;

        const forward = step.to > step.from;
        const jump = step.cost > diskSize / 2;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = jump ? 'rgba(167, 139, 250, 0.5)' : forward ? 'rgba(52, 211, 153, 0.5)' : 'rgba(251, 113, 133, 0.5)';
        ctx.lineWidth = 1.5;
        if (jump) ctx.setLineDash([4, 3]);
        else ctx.setLineDash([]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // ---- Head arm ----
      const headFrac = headPos / (diskSize - 1);
      const headR = innerR + (outerR - innerR) * headFrac;
      const headAngle = -Math.PI / 2;

      // Arm line from center
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const armX = cx + Math.cos(headAngle) * headR;
      const armY = cy + Math.sin(headAngle) * headR;
      ctx.lineTo(armX, armY);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Head dot with glow
      const headGlow = ctx.createRadialGradient(armX, armY, 0, armX, armY, 18);
      headGlow.addColorStop(0, 'rgba(34, 211, 238, 0.5)');
      headGlow.addColorStop(0.5, 'rgba(34, 211, 238, 0.15)');
      headGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = headGlow;
      ctx.fillRect(armX - 18, armY - 18, 36, 36);

      ctx.beginPath();
      ctx.arc(armX, armY, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#0e7490';
      ctx.fill();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // ---- Center spindle ----
      const spindleGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, innerR);
      spindleGrad.addColorStop(0, '#2a2a3a');
      spindleGrad.addColorStop(0.6, '#1a1a25');
      spindleGrad.addColorStop(1, '#12121a');
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = spindleGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Center label
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#22d3ee';
      ctx.fillText(Math.round(headPos).toString(), cx, cy - 6);
      ctx.font = '8px sans-serif';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.fillText('HEAD', cx, cy + 8);

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [size, diskSize, requests, simulationResult, currentStep, animatingPosition, headPos, completedSteps, order]);

  if (!diskSize || diskSize <= 0) return null;

  return (
    <div className="bg-dark-800 border border-dark-600 rounded-2xl p-5 relative overflow-hidden" ref={containerRef}>
      {/* Background animated gradient */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-violet-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-cyan-400 flex items-center gap-2">
            <svg className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
            Disk Platter
          </h2>
          {/* Legend */}
          <div className="flex items-center gap-3 text-[10px]">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Forward
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400" /> Reverse
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-0.5 border-t border-dashed border-violet-400" /> Jump
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            style={{ width: size, height: size }}
            className="rounded-full"
          />
        </div>

        {/* Seek bar below */}
        <div className="mt-4 relative">
          <div className="flex items-center justify-between text-[10px] text-gray-600 mb-1">
            <span>0</span>
            <span className="text-cyan-400 font-mono text-xs font-bold">
              Position: {Math.round(headPos)} / {diskSize - 1}
            </span>
            <span>{diskSize - 1}</span>
          </div>
          <div className="h-2 bg-dark-600 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-cyan-500/80 to-cyan-400/80 rounded-full transition-all duration-150"
              style={{ width: `${(headPos / (diskSize - 1)) * 100}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-cyan-400 border-2 border-dark-800 shadow-lg shadow-cyan-500/30 transition-all duration-150"
              style={{ left: `calc(${(headPos / (diskSize - 1)) * 100}% - 7px)` }}
            />
          </div>
          {/* Request markers on bar */}
          <div className="relative h-2 mt-0.5">
            {(requests || []).map((r, i) => {
              const served = order.slice(0, currentStep + 1).includes(r);
              return (
                <div
                  key={i}
                  className={`absolute top-0 w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    served ? 'bg-emerald-400/60' : 'bg-amber-400'
                  }`}
                  style={{ left: `${(r / (diskSize - 1)) * 100}%` }}
                  title={`Request: ${r}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
