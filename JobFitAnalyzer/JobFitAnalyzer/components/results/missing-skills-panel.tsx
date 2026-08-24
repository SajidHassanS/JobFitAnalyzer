import { SkillTag } from "@/components/ui/skill-tag";

// ---------------------------------------------------------------------------
// MissingSkillsPanel — accordion content for missing skills
// ---------------------------------------------------------------------------

export interface MissingSkillsPanelProps {
  skills: string[];
}

export function MissingSkillsPanel({ skills }: MissingSkillsPanelProps) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {skills.map((skill) => (
        <SkillTag key={skill} label={skill} variant="missing" />
      ))}
      {skills.length === 0 && (
        <p className="text-sm text-[#6b7280]">
          No missing skills — great match!
        </p>
      )}
    </div>
  );
}
