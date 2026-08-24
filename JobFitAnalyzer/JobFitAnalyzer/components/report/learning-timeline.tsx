import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import type { LearningTimelineItem, ImprovementPlanDay } from "@/types";

// ---------------------------------------------------------------------------
// LearningTimeline — two-column: timeline left, resources right (Screen 5)
// ---------------------------------------------------------------------------

export interface LearningTimelineProps {
  timeline: LearningTimelineItem[];
  improvementPlan?: ImprovementPlanDay[];
}

function getResourceLink(text: string) {
  const mdMatch = text.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
  if (mdMatch) {
    return {
      href: mdMatch[2],
      label: text.replace(mdMatch[0], mdMatch[1])
    };
  }
  const urlMatch = text.match(/(https?:\/\/[^\s)]+)/);
  if (urlMatch) {
    return {
      href: urlMatch[1],
      label: text
    };
  }
  return {
    href: `https://www.google.com/search?q=${encodeURIComponent(text)}`,
    label: text
  };
}

export function LearningTimeline({
  timeline,
  improvementPlan,
}: LearningTimelineProps) {
  // Extract all recommended resources across timeline items
  const allResources = timeline.flatMap((item) =>
    item.resources.map((res) => ({
      skill: item.skill,
      title: res,
    })),
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 animate-fade-in-up">
      {/* ── Left column: Timeline ─────────────────────────────────── */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-[#edf0e8]" />

        <div className="flex flex-col gap-8">
          {timeline.map((item, i) => {
            const isActive = i === 0;
            return (
              <div key={`${item.skill}-${i}`} className="flex gap-5 relative">
                {/* Dot marker */}
                <div
                  className={cn(
                    "relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                    isActive
                      ? "border-[#90B200] bg-[#90B200]"
                      : "border-[#d5d8d0] bg-white",
                  )}
                >
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-white" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-2">
                  {/* Week label + status badge */}
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-xs font-bold text-[#6b7280] uppercase">
                      Estimated Duration: {item.estimated_weeks} {item.estimated_weeks === 1 ? "Week" : "Weeks"}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-wider",
                        isActive ? "bg-[#90B200]/10 text-[#90B200]" : "bg-[#f5f5f5] text-[#6b7280]",
                      )}
                    >
                      {isActive ? "IN PROGRESS" : "UPCOMING"}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-[#1f2740] mb-1">
                    Focus Skill: {item.skill}
                  </h3>

                  {/* Description / Resources list */}
                  <div className="text-sm text-[#6b7280] leading-relaxed">
                    <p className="font-medium text-[#1f2740] text-xs mb-1">Key Action Items:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      {item.resources.map((res, idx) => {
                        const link = getResourceLink(res);
                        return (
                          <li key={idx}>
                            <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-[#90B200] hover:underline">
                              {link.label}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Render 30-day plan if present */}
          {improvementPlan && improvementPlan.length > 0 && (
            <div className="mt-6 border-t border-[#edf0e8] pt-6">
              <h3 className="text-base font-bold text-[#1f2740] mb-4">
                30-Day Detailed Action Plan
              </h3>
              <div className="flex flex-col gap-4">
                {improvementPlan.map((plan, idx) => (
                  <div key={idx} className="rounded-[12px] border border-[#edf0e8] bg-white p-4">
                    <span className="text-xs font-bold text-[#90B200] uppercase">{plan.day_range}</span>
                    <h4 className="text-sm font-bold text-[#1f2740] mt-1">{plan.focus_area}</h4>
                    <ul className="mt-2 list-disc list-inside text-xs text-[#6b7280] space-y-1">
                      {plan.action_items.map((action, actionIdx) => (
                        <li key={actionIdx}>{action}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Right column: Recommended Resources ───────────────────── */}
      <div>
        <h3 className="text-base font-bold text-[#1f2740] mb-4">
          Recommended Resources
        </h3>
        <div className="flex flex-col gap-3">
          {allResources.map((res, i) => {
            const link = getResourceLink(res.title);
            return (
              <a
                key={i}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-3 rounded-[12px] border border-[#edf0e8] bg-white p-4 transition-all hover:border-[#d5e4a0] hover:shadow-sm cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1f2740]">
                    {link.label}
                  </p>
                  <p className="text-xs text-[#6b7280] mt-0.5">
                    Skill: {res.skill}
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#d5d8d0] group-hover:text-[#90B200] transition-colors mt-0.5" />
              </a>
            );
          })}
          {allResources.length === 0 && (
            <p className="text-xs text-[#6b7280]">No additional resources listed.</p>
          )}
        </div>
      </div>
    </div>
  );
}
