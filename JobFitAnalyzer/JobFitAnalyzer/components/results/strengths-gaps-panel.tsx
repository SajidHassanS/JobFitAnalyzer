import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

// ---------------------------------------------------------------------------
// StrengthsGapsPanel — two-column strengths vs gaps layout
// ---------------------------------------------------------------------------

export interface StrengthsGapsPanelProps {
  strengths: string[];
  gaps: string[];
}

export function StrengthsGapsPanel({
  strengths,
  gaps,
}: StrengthsGapsPanelProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Key Strengths */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f5f8ed]">
            <CheckCircle2 className="h-4 w-4 text-[#90B200]" />
          </div>
          <h3 className="text-sm font-bold text-[#1f2740]">Key Strengths</h3>
        </div>
        <ul className="flex flex-col gap-3">
          {strengths.map((text, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#90B200] mt-0.5" />
              <span className="text-sm text-[#1f2740] leading-relaxed">
                {text}
              </span>
            </li>
          ))}
          {strengths.length === 0 && (
            <p className="text-sm text-[#6b7280]">No key strengths highlighted.</p>
          )}
        </ul>
      </div>

      {/* Identified Gaps */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </div>
          <h3 className="text-sm font-bold text-[#1f2740]">Identified Gaps</h3>
        </div>
        <ul className="flex flex-col gap-3">
          {gaps.map((text, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <XCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              <span className="text-sm text-[#1f2740] leading-relaxed">
                {text}
              </span>
            </li>
          ))}
          {gaps.length === 0 && (
            <p className="text-sm text-[#6b7280]">No specific gaps identified.</p>
          )}
        </ul>
      </div>
    </div>
  );
}
