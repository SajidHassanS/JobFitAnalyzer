import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// SkillTag — pill tag for matched or missing skills
// ---------------------------------------------------------------------------

export interface SkillTagProps {
  label: string;
  variant: "matched" | "missing";
  className?: string;
}

export function SkillTag({ label, variant, className }: SkillTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
        variant === "matched"
          ? "bg-[#f5f8ed] text-[#3d5200] border border-[#d5e4a0]"
          : "bg-red-50 text-red-700 border border-red-200",
        className,
      )}
    >
      {label}
    </span>
  );
}
