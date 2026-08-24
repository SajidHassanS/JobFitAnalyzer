import { CheckCircle2 } from "lucide-react";

// ---------------------------------------------------------------------------
// RecommendationsPanel — actionable recommendation bullets
// ---------------------------------------------------------------------------

export interface RecommendationsPanelProps {
  recommendations?: string[] | string | null;
}

function renderRecommendation(text: string) {
  // 1. Check for markdown links: [Title](url)
  const mdMatch = text.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
  if (mdMatch) {
    const before = text.substring(0, mdMatch.index);
    const after = text.substring(mdMatch.index! + mdMatch[0].length);
    return (
      <>
        {before}
        <a href={mdMatch[2]} target="_blank" rel="noopener noreferrer" className="text-[#90B200] hover:underline font-semibold">
          {mdMatch[1]}
        </a>
        {after}
      </>
    );
  }

  // 2. Check for raw URLs in the text
  const urlMatch = text.match(/(https?:\/\/[^\s)]+)/);
  if (urlMatch) {
    const before = text.substring(0, urlMatch.index);
    const after = text.substring(urlMatch.index! + urlMatch[0].length);
    return (
      <>
        {before}
        <a href={urlMatch[1]} target="_blank" rel="noopener noreferrer" className="text-[#90B200] hover:underline font-semibold">
          {urlMatch[1]}
        </a>
        {after}
      </>
    );
  }

  // 3. Fallback: If it's a short text, treat as a resource title and link to Google search
  if (text.length < 60) {
    return (
      <a href={`https://www.google.com/search?q=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="text-[#90B200] hover:underline font-semibold">
        {text}
      </a>
    );
  }

  // Otherwise, it's just a sentence
  return <>{text}</>;
}

export function RecommendationsPanel({
  recommendations,
}: RecommendationsPanelProps) {
  let list: string[] = [];
  if (Array.isArray(recommendations)) {
    list = recommendations;
  } else if (typeof recommendations === "string" && recommendations.trim()) {
    list = recommendations.split("\n").filter((line) => line.trim().length > 0);
  }

  return (
    <ul className="flex flex-col gap-4">
      {list.map((rec, i) => (
        <li key={i} className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#90B200] mt-0.5" />
          <span className="text-sm text-[#1f2740] leading-relaxed">
            {renderRecommendation(rec)}
          </span>
        </li>
      ))}
      {list.length === 0 && (
        <p className="text-sm text-[#6b7280]">
          Recommendations will be generated after completing the skill assessment and viewing the final report.
        </p>
      )}
    </ul>
  );
}
