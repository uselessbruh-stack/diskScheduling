import { useEffect, useRef } from 'react';

export default function TimelinePanel({
  simulationResult,
  currentStep,
  requests,
}) {
  const steps = simulationResult?.steps || [];
  const order = simulationResult?.order || [];
  const activeRef = useRef(null);

  // Auto-scroll to active step
  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStep]);

  return (
    <div className="bg-dark-800 border border-dark-600 rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Timeline
      </h2>

      {steps.length === 0 ? (
        <div className="text-gray-600 text-xs py-6 text-center">
          Start simulation to see steps
        </div>
      ) : (
        <div className="space-y-1 max-h-[520px] overflow-y-auto pr-1 scrollbar-thin">
          {steps.map((step, i) => {
            const isActive = i === currentStep - 1;
            const isDone = i < currentStep;
            const isServed = requests?.includes(step.to);
            const forward = step.to > step.from;
            const jump = step.cost > (simulationResult?.totalSeek || Infinity) / 2;

            return (
              <div
                key={i}
                ref={isActive ? activeRef : null}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all duration-300 ${
                  isActive
                    ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 shadow-sm shadow-cyan-500/10'
                    : isDone
                    ? 'bg-dark-700/30 text-gray-500'
                    : 'text-gray-700'
                }`}
              >
                {/* Step indicator */}
                <div className="relative">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 transition-all ${
                      isActive
                        ? 'bg-cyan-500 text-dark-900 shadow-md shadow-cyan-500/30'
                        : isDone
                        ? 'bg-dark-600 text-gray-500'
                        : 'bg-dark-700 text-gray-700'
                    }`}
                  >
                    {isDone && !isActive ? '✓' : i + 1}
                  </div>
                  {isActive && (
                    <div className="absolute inset-0 w-5 h-5 rounded-full bg-cyan-400/30 animate-ping" />
                  )}
                </div>

                {/* Movement info */}
                <div className="flex-1 min-w-0 font-mono">
                  <span className={isDone ? 'text-gray-400' : ''}>{step.from}</span>
                  <span className={`mx-1 ${
                    isActive ? 'text-cyan-400' : forward ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    →
                  </span>
                  <span className={isDone ? 'text-gray-400' : ''}>{step.to}</span>
                  {isServed && isDone && (
                    <span className="text-emerald-500 ml-1">✓</span>
                  )}
                </div>

                {/* Cost badge */}
                <div
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : isDone
                      ? 'bg-dark-600/50 text-gray-600'
                      : 'text-gray-700'
                  }`}
                >
                  {step.cost}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Current action */}
      {currentStep > 0 && currentStep <= steps.length && (
        <div className="mt-3 pt-2.5 border-t border-dark-600">
          <div className="text-xs text-gray-400">
            <span className="text-cyan-400 font-semibold">Now: </span>
            <span className="text-white font-mono">{steps[currentStep - 1].from}</span>
            {' → '}
            <span className="text-white font-mono">{steps[currentStep - 1].to}</span>
            {' '}
            <span className="text-amber-400/80">(seek {steps[currentStep - 1].cost})</span>
          </div>
        </div>
      )}

      {currentStep > 0 && currentStep >= steps.length && (
        <div className="mt-3 pt-2.5 border-t border-dark-600">
          <div className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Simulation complete
          </div>
        </div>
      )}
    </div>
  );
}
