import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// ScoreCircle — SVG donut chart showing overall fit percentage
// ---------------------------------------------------------------------------

export interface ScoreCircleProps {
  /** 0-100 */
  score: number;
  /** Label below the score, e.g. "Good Fit" */
  label: string;
  /** Diameter in pixels */
  size?: number;
  className?: string;
}

function circleColor(score: number): string {
  if (score >= 70) return "#90B200";
  if (score >= 50) return "#F59E0B";
  return "#EF4444";
}

function labelColor(score: number): string {
  if (score >= 70) return "text-[#90B200]";
  if (score >= 50) return "text-amber-500";
  return "text-red-500";
}

export function ScoreCircle({
  score,
  label,
  size = 160,
  className,
}: ScoreCircleProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const color = circleColor(clamped);

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#edf0e8"
            strokeWidth={strokeWidth}
          />
          {/* Fill arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-[stroke-dashoffset] duration-1000 ease-out"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-3xl font-extrabold leading-none"
            style={{ color }}
          >
            {clamped}%
          </span>
        </div>
      </div>
      <span className={cn("text-sm font-semibold", labelColor(clamped))}>
        {label}
      </span>
    </div>
  );
}
