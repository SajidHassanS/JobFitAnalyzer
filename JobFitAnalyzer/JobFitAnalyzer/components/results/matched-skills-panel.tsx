import { SkillTag } from "@/components/ui/skill-tag";

// ---------------------------------------------------------------------------
// MatchedSkillsPanel — accordion content for matched skills
// ---------------------------------------------------------------------------

export interface MatchedSkillsPanelProps {
  skills: string[];
}

export function MatchedSkillsPanel({ skills }: MatchedSkillsPanelProps) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {skills.map((skill) => (
        <SkillTag key={skill} label={skill} variant="matched" />
      ))}
      {skills.length === 0 && (
        <p className="text-sm text-[#6b7280]">No matched skills found.</p>
      )}
    </div>
  );
}
