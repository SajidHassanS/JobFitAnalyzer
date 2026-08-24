import type { SkillLevel } from "@/types";

// ---------------------------------------------------------------------------
// SkillLevelDots — renders 2 colored dots for Good/Normal/Weak indicators
// ---------------------------------------------------------------------------

const DOT_COLORS: Record<SkillLevel, string> = {
  good: "bg-[#90B200]",
  normal: "bg-[#E5A100]",
  weak: "bg-[#DC2626]",
};

export interface SkillLevelDotsProps {
  level: SkillLevel;
}

export function SkillLevelDots({ level }: SkillLevelDotsProps) {
  return (
    <div className="flex items-center gap-1">
      <span className={`h-2.5 w-2.5 rounded-full ${DOT_COLORS[level]}`} />
      <span className={`h-2.5 w-2.5 rounded-full ${DOT_COLORS[level]}`} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// SkillIndicatorLegend — the Good/Normal/Weak legend block
// ---------------------------------------------------------------------------

export function SkillIndicatorLegend() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#1f2740]">Good</span>
        <SkillLevelDots level="good" />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#1f2740]">Normal</span>
        <SkillLevelDots level="normal" />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#1f2740]">Weak</span>
        <SkillLevelDots level="weak" />
      </div>
    </div>
  );
}
