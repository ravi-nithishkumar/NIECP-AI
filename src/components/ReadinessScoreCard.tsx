import { ReadinessThresholdBadge } from "./StatusBadge";

interface ReadinessScoreCardProps {
  overall: number;
  breakdown: { label: string; score: number; weight: number }[];
  disclaimer?: boolean;
}

export default function ReadinessScoreCard({ overall, breakdown, disclaimer = true }: ReadinessScoreCardProps) {
  const color = overall >= 95 ? "#16A34A" : overall >= 80 ? "#1B4FD8" : overall >= 60 ? "#D97706" : "#DC2626";

  return (
    <div className="bg-white rounded-xl border border-[var(--border)] p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="font-display font-semibold text-base text-[var(--foreground)]">Application Readiness Score</h3>
          <p className="text-sm text-[var(--muted-foreground)] mt-0.5">Guidance score — not an official government acceptance score</p>
        </div>
        <ReadinessThresholdBadge score={overall} />
      </div>

      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-20 h-20 shrink-0">
          <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#EEF2FF" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15.9" fill="none"
              stroke={color} strokeWidth="3"
              strokeDasharray={`${overall} ${100 - overall}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-display font-bold" style={{ color }}>{overall}%</span>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          {breakdown.map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-xs mb-0.5">
                <span className="text-[var(--muted-foreground)]">{item.label}</span>
                <span className="font-medium text-[var(--foreground)]">{item.score}%</span>
              </div>
              <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${item.score}%`, backgroundColor: item.score >= 80 ? "#16A34A" : item.score >= 60 ? "#D97706" : "#DC2626" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {disclaimer && (
        <p className="text-xs text-[var(--muted-foreground)] border-t border-[var(--border)] pt-3">
          This is a guidance score to help you prepare. Final acceptance is determined by the relevant government authority.
        </p>
      )}
    </div>
  );
}
