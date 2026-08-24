import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// ProgressBar — horizontal bar with animated fill
// ---------------------------------------------------------------------------

export interface ProgressBarProps {
  /** 0-100 */
  value: number;
  label: string;
  /** Show percentage text */
  showValue?: boolean;
  className?: string;
  size?: "sm" | "md";
}

function barColor(value: number): string {
  if (value >= 70) return "bg-[#90B200]";
  if (value >= 50) return "bg-amber-400";
  return "bg-red-400";
}

function textColor(value: number): string {
  if (value >= 70) return "text-[#1f2740]";
  if (value >= 50) return "text-amber-600";
  return "text-red-600";
}

export function ProgressBar({
  value,
  label,
  showValue = true,
  className,
  size = "md",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const trackHeight = size === "sm" ? "h-2" : "h-2.5";

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#1f2740]">{label}</span>
        {showValue && (
          <span className={cn("text-sm font-bold", textColor(clamped))}>
            {clamped}%
          </span>
        )}
      </div>
      <div
        className={cn(
          "w-full rounded-full bg-[#edf0e8] overflow-hidden",
          trackHeight,
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            barColor(clamped),
          )}
          style={{ width: `${clamped}%` }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${clamped}%`}
        />
      </div>
    </div>
  );
}
