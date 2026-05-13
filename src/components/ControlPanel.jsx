import { useState } from 'react';

const ALGORITHMS = ['FCFS', 'SSTF', 'SCAN', 'C-SCAN', 'LOOK', 'C-LOOK'];
const SCAN_ALGOS = ['SCAN', 'C-SCAN', 'LOOK', 'C-LOOK'];

export default function ControlPanel({
  onStart,
  onStep,
  onReset,
  isPlaying,
  isSimulating,
  speed,
  onSpeedChange,
}) {
  const [requestStr, setRequestStr] = useState('98, 183, 37, 122, 14, 124, 65, 67');
  const [head, setHead] = useState('53');
  const [diskSize, setDiskSize] = useState('200');
  const [direction, setDirection] = useState('right');
  const [algorithm, setAlgorithm] = useState('FCFS');
  const [error, setError] = useState('');

  const validate = () => {
    const ds = parseInt(diskSize);
    const h = parseInt(head);
    if (isNaN(ds) || ds <= 0) return 'Disk size must be a positive number';
    if (isNaN(h) || h < 0 || h >= ds) return `Head must be between 0 and ${ds - 1}`;
    const parts = requestStr.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return 'Enter at least one request';
    for (const p of parts) {
      const n = parseInt(p);
      if (isNaN(n) || n < 0 || n >= ds) return `Request "${p}" must be between 0 and ${ds - 1}`;
    }
    return '';
  };

  const handleStart = () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    const requests = requestStr.split(',').map((s) => parseInt(s.trim())).filter((n) => !isNaN(n));
    onStart({
      requests,
      head: parseInt(head),
      diskSize: parseInt(diskSize),
      direction,
      algorithm,
    });
  };

  const handleStep = () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    const requests = requestStr.split(',').map((s) => parseInt(s.trim())).filter((n) => !isNaN(n));
    onStep({
      requests,
      head: parseInt(head),
      diskSize: parseInt(diskSize),
      direction,
      algorithm,
    });
  };

  return (
    <div className="bg-dark-800 border border-dark-600 rounded-2xl p-5 space-y-4">
      <h2 className="text-lg font-semibold text-cyan-400 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Control Panel
      </h2>

      {/* Algorithm */}
      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1.5">Algorithm</label>
        <select
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
          disabled={isSimulating}
          className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-50"
        >
          {ALGORITHMS.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>

      {/* Request Queue */}
      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1.5">Request Queue (comma-separated)</label>
        <textarea
          value={requestStr}
          onChange={(e) => setRequestStr(e.target.value)}
          disabled={isSimulating}
          rows={2}
          className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-50 resize-none"
          placeholder="e.g. 98, 183, 37, 122, 14, 124, 65, 67"
        />
      </div>

      {/* Head + Disk Size */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">Head Position</label>
          <input
            type="number"
            value={head}
            onChange={(e) => setHead(e.target.value)}
            disabled={isSimulating}
            min={0}
            className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-50"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">Disk Size</label>
          <input
            type="number"
            value={diskSize}
            onChange={(e) => setDiskSize(e.target.value)}
            disabled={isSimulating}
            min={1}
            className="w-full bg-dark-700 border border-dark-500 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-50"
          />
        </div>
      </div>

      {/* Direction */}
      {SCAN_ALGOS.includes(algorithm) && (
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">Direction</label>
          <div className="flex gap-2">
            {['left', 'right'].map((d) => (
              <button
                key={d}
                onClick={() => setDirection(d)}
                disabled={isSimulating}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  direction === d
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                    : 'bg-dark-700 text-gray-400 border border-dark-500 hover:border-dark-400'
                } disabled:opacity-50`}
              >
                {d === 'left' ? '← Left' : 'Right →'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Speed */}
      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1.5">
          Speed: {speed}ms per step
        </label>
        <input
          type="range"
          min={50}
          max={2000}
          step={50}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="w-full accent-cyan-500"
        />
        <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
          <span>Fast</span>
          <span>Slow</span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2 text-xs text-rose-400">
          {error}
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleStart}
          disabled={isSimulating && isPlaying}
          className="flex-1 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white font-medium py-2.5 rounded-lg text-sm transition-all duration-200 shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPlaying ? '▶ Playing...' : '▶ Start'}
        </button>
        <button
          onClick={handleStep}
          disabled={isPlaying}
          className="flex-1 bg-dark-600 hover:bg-dark-500 text-gray-300 font-medium py-2.5 rounded-lg text-sm transition-all duration-200 border border-dark-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ⏭ Step
        </button>
        <button
          onClick={onReset}
          className="px-4 bg-dark-700 hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 font-medium py-2.5 rounded-lg text-sm transition-all duration-200 border border-dark-500 hover:border-rose-500/30"
        >
          ↺
        </button>
      </div>
    </div>
  );
}
