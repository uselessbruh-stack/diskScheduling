import { useState, useRef, useCallback, useEffect } from 'react';
import ControlPanel from './components/ControlPanel';
import DiskVisualizer from './components/DiskVisualizer';
import GraphVisualizer from './components/GraphVisualizer';
import TimelinePanel from './components/TimelinePanel';
import StatsPanel from './components/StatsPanel';
import { runAlgorithm } from './algorithms';

export default function App() {
  const [requests, setRequests] = useState([]);
  const [diskSize, setDiskSize] = useState(200);
  const [algorithm, setAlgorithm] = useState('FCFS');
  const [simulationResult, setSimulationResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [animatingPosition, setAnimatingPosition] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const playIntervalRef = useRef(null);
  const animFrameRef = useRef(null);

  // Animate head between two positions
  const animateHead = useCallback((from, to, duration, onDone) => {
    const startTime = performance.now();
    const animate = (time) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      const pos = from + (to - from) * eased;
      setAnimatingPosition(pos);
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setAnimatingPosition(null);
        onDone?.();
      }
    };
    animFrameRef.current = requestAnimationFrame(animate);
  }, []);

  const advanceStep = useCallback((result, step, cb) => {
    if (step >= result.steps.length) {
      setCurrentStep(result.steps.length);
      setIsPlaying(false);
      cb?.();
      return;
    }
    const s = result.steps[step];
    const dur = Math.max(speed * 0.6, 80);
    animateHead(s.from, s.to, dur, () => {
      setCurrentStep(step + 1);
      cb?.();
    });
  }, [speed, animateHead]);

  const startAutoPlay = useCallback((result, startStep) => {
    setIsPlaying(true);
    let step = startStep;
    const playNext = () => {
      if (step >= result.steps.length) {
        setCurrentStep(result.steps.length);
        setIsPlaying(false);
        return;
      }
      advanceStep(result, step, () => {
        step++;
        playIntervalRef.current = setTimeout(playNext, speed * 0.3);
      });
    };
    playNext();
  }, [speed, advanceStep]);

  const handleStart = useCallback((params) => {
    clearTimeout(playIntervalRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const result = runAlgorithm(
      params.algorithm, params.requests, params.head, params.direction, params.diskSize
    );

    setRequests(params.requests);
    setDiskSize(params.diskSize);
    setAlgorithm(params.algorithm);
    setSimulationResult(result);
    setCurrentStep(0);
    setAnimatingPosition(null);
    setIsSimulating(true);

    setTimeout(() => startAutoPlay(result, 0), 100);
  }, [startAutoPlay]);

  const handleStep = useCallback((params) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    clearTimeout(playIntervalRef.current);
    setIsPlaying(false);

    let result = simulationResult;
    let step = currentStep;

    if (!result) {
      result = runAlgorithm(
        params.algorithm, params.requests, params.head, params.direction, params.diskSize
      );
      setRequests(params.requests);
      setDiskSize(params.diskSize);
      setAlgorithm(params.algorithm);
      setSimulationResult(result);
      setCurrentStep(0);
      setIsSimulating(true);
      step = 0;
    }

    advanceStep(result, step, null);
  }, [simulationResult, currentStep, advanceStep]);

  const handleReset = useCallback(() => {
    clearTimeout(playIntervalRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setSimulationResult(null);
    setCurrentStep(0);
    setIsPlaying(false);
    setAnimatingPosition(null);
    setIsSimulating(false);
    setRequests([]);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(playIntervalRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-dark-900 relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] bg-cyan-500/[0.02] rounded-full blur-3xl" />
        <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] bg-violet-500/[0.02] rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/[0.01] rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 px-4 py-4 lg:px-6">
        {/* Header */}
        <div className="max-w-[1800px] mx-auto mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 via-violet-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                </svg>
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-dark-900 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-cyan-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent tracking-tight">
                Disk Scheduling Visualizer
              </h1>
              <p className="text-xs text-gray-500 flex items-center gap-2">
                Interactive simulation engine
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-dark-700 text-gray-500 border border-dark-600">
                  v2.0
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Main Layout: Control | Disk + Timeline | Graph spans full width below */}
        <div className="max-w-[1800px] mx-auto">
          {/* Top row: Controls + Disk + Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
            {/* Left: Control Panel */}
            <div className="lg:col-span-3">
              <ControlPanel
                onStart={handleStart}
                onStep={handleStep}
                onReset={handleReset}
                isPlaying={isPlaying}
                isSimulating={isSimulating}
                speed={speed}
                onSpeedChange={setSpeed}
              />
            </div>

            {/* Center: Disk Visualizer */}
            <div className="lg:col-span-6">
              <DiskVisualizer
                diskSize={diskSize}
                requests={requests}
                simulationResult={simulationResult}
                currentStep={currentStep}
                animatingPosition={animatingPosition}
              />
            </div>

            {/* Right: Timeline */}
            <div className="lg:col-span-3">
              <TimelinePanel
                simulationResult={simulationResult}
                currentStep={currentStep}
                requests={requests}
              />
            </div>
          </div>

          {/* Bottom row: Graph (full width) + Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-9">
              <GraphVisualizer
                simulationResult={simulationResult}
                currentStep={currentStep}
                diskSize={diskSize}
              />
            </div>
            <div className="lg:col-span-3">
              <StatsPanel
                simulationResult={simulationResult}
                currentStep={currentStep}
                algorithm={algorithm}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="max-w-[1800px] mx-auto mt-5 text-center text-[10px] text-gray-700 flex items-center justify-center gap-1.5">
          <span className="w-1 h-1 rounded-full bg-gray-800" />
          FCFS • SSTF • SCAN • C-SCAN • LOOK • C-LOOK
          <span className="w-1 h-1 rounded-full bg-gray-800" />
        </div>
      </div>
    </div>
  );
}
