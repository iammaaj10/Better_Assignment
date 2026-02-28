export default function Navbar({ step, setStep }) {
  const steps = [
    { num: 1, label: "Create Group" },
    { num: 2, label: "Add Expenses" },
    { num: 3, label: "Balances" },
  ];

  return (
    <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-4">

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            R
          </div>
          <span className="font-bold text-lg tracking-tight text-white">
            Room<span className="text-indigo-400">Split</span>
          </span>
        </div>

        {/* Steps */}
        <div className="flex items-center">
          {steps.map((s, i) => {
            const isCompleted = step > s.num;
            const isActive = step === s.num;
            const isClickable = isCompleted;

            return (
              <div key={s.num} className="flex items-center">
                {/* Step pill */}
                <button
                  onClick={() => isClickable && setStep(s.num)}
                  disabled={!isClickable && !isActive}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                    ${isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                      : isCompleted
                      ? "bg-slate-800 text-emerald-400 hover:bg-slate-700 cursor-pointer"
                      : "bg-transparent text-slate-500 cursor-default"}
                  `}
                >
                  {/* Step icon */}
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                    ${isActive
                      ? "bg-white/20 text-white"
                      : isCompleted
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-slate-700 text-slate-500"}
                  `}>
                    {isCompleted ? "✓" : s.num}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>

                {/* Connector line between steps */}
                {i < steps.length - 1 && (
                  <div className={`w-8 h-px mx-1 transition-all duration-300
                    ${step > s.num ? "bg-emerald-500/50" : "bg-slate-700"}
                  `} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active step progress bar at bottom */}
      <div className="h-0.5 bg-slate-800">
        <div
          className="h-full bg-indigo-500 transition-all duration-500 ease-out"
          style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
        />
      </div>
    </nav>
  );
}