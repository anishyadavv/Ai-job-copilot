/** Circular match score visualization (0–100) */
export default function MatchScoreRing({ score }) {
  const value = Math.min(100, Math.max(0, score ?? 0));
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (value / 100) * circumference;

  const color =
    value >= 75 ? 'text-emerald-500' : value >= 50 ? 'text-amber-500' : 'text-red-500';

  return (
    <div className="relative inline-flex h-28 w-28 items-center justify-center">
      <svg className="-rotate-90 transform" width="112" height="112" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          className={color}
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <span className="text-2xl font-bold text-slate-900">{value}%</span>
        <p className="text-xs text-slate-500">Match</p>
      </div>
    </div>
  );
}
