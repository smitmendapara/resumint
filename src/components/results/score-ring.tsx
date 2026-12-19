import { cn } from "@/lib/utils";
import { getScoreBand } from "@/lib/config/scoring-weights";
import { TONE_STROKE, TONE_TEXT, type Tone } from "@/components/results/tone";

export interface ScoreRingProps {
  score: number;
  size?: number;
  stroke?: number;
  className?: string;
}

export function ScoreRing({
  score,
  size = 168,
  stroke = 12,
  className,
}: ScoreRingProps) {
  const band = getScoreBand(score);
  const tone = band.tone as Tone;
  const pct = Math.max(0, Math.min(100, score));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out", TONE_STROKE[tone])}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tracking-tight tabular-nums">
          {Math.round(pct)}
          <span className="text-muted-foreground text-lg">/100</span>
        </span>
        <span className={cn("text-sm font-medium", TONE_TEXT[tone])}>
          {band.label}
        </span>
      </div>
      <span className="sr-only">
        Overall resume score: {Math.round(pct)} out of 100 ({band.label}).
      </span>
    </div>
  );
}
