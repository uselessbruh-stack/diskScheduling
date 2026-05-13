export default function StatsPanel({ simulationResult, currentStep, algorithm }) {
  const steps = simulationResult?.steps || [];
  const totalSeek = simulationResult?.totalSeek || 0;
  const completedSteps = steps.slice(0, currentStep);
  const currentSeek = completedSteps.reduce((acc, s) => acc + s.cost, 0);
  const avgSeek = completedSteps.length > 0 ? (currentSeek / completedSteps.length).toFixed(1) : '0';
  const progress = steps.length > 0 ? (currentStep / steps.length) * 100 : 0;

  const stats = [
    {
      label: 'Total Seek',
      value: totalSeek,
      current: currentSeek,
      color: 'cyan',
      icon: '⚡',
    },
    {
      label: 'Steps',
      value: `${currentStep} / ${steps.length}`,
      current: `${Math.round(progress)}%`,
      color: 'emerald',
      icon: '📊',
    },
    {
      label: 'Avg Seek',
      value: avgSeek,
      current: algorithm || '—',
      color: 'violet',
      icon: '📈',
    },
  ];

  const colorMap = {
    cyan: {
      bg: 'bg-cyan-500/5',
      border: 'border-cyan-500/15',
      text: 'text-cyan-400',
      bar: 'from-cyan-500 to-cyan-400',
    },
    emerald: {
      bg: 'bg-emerald-500/5',
      border: 'border-emerald-500/15',
      text: 'text-emerald-400',
      bar: 'from-emerald-500 to-emerald-400',
    },
    violet: {
      bg: 'bg-violet-500/5',
      border: 'border-violet-500/15',
      text: 'text-violet-400',
      bar: 'from-violet-500 to-violet-400',
    },
  };

  return (
    <div className="bg-dark-800 border border-dark-600 rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
        📉 Statistics
      </h2>

      <div className="grid grid-cols-3 gap-2">
        {stats.map((s, i) => {
          const c = colorMap[s.color];
          return (
            <div key={i} className={`${c.bg} border ${c.border} rounded-xl p-3 text-center`}>
              <div className="text-lg mb-0.5">{s.icon}</div>
              <div className={`text-xl font-bold ${c.text} font-mono`}>{s.value}</div>
              <div className="text-[10px] text-gray-500 mt-0.5">{s.label}</div>
              <div className="text-[10px] text-gray-600">{s.current}</div>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      {steps.length > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-[10px] text-gray-500 mb-1">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-violet-500 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
