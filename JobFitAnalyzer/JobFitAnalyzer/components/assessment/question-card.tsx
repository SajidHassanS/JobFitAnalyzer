"use client";

import { cn } from "@/lib/utils/utils";
import type { AssessmentQuestionOut } from "@/types";

// ---------------------------------------------------------------------------
// QuestionCard — single MCQ question with A/B/C/D prefixed options
// ---------------------------------------------------------------------------

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

export interface QuestionCardProps {
  question: AssessmentQuestionOut;
  selectedOption: number | null;
  onSelect: (optionIndex: number) => void;
}

export function QuestionCard({
  question,
  selectedOption,
  onSelect,
}: QuestionCardProps) {
  return (
    <div className="animate-fade-in-up">
      {/* Question text */}
      <h2 className="text-lg font-bold text-[#1f2740] mb-6 leading-relaxed">
        {question.question}
      </h2>

      {/* Options */}
      <div className="flex flex-col gap-3">
        {question.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(idx)}
              className={cn(
                "flex items-center gap-3 rounded-[14px] border-2 px-5 py-4 text-left text-sm font-medium transition-all min-h-[52px]",
                isSelected
                  ? "border-[#90B200] bg-[#f5f8ed] text-[#3d5200]"
                  : "border-[#edf0e8] bg-white text-[#1f2740] hover:border-[#d5e4a0] hover:bg-[#fafbf7]",
              )}
              id={`option-${question.id}-${idx}`}
            >
              {/* Radio circle */}
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  isSelected
                    ? "border-[#90B200] bg-[#90B200]"
                    : "border-[#d5d8d0]",
                )}
              >
                {isSelected && (
                  <span className="h-2 w-2 rounded-full bg-white" />
                )}
              </span>
              {/* Letter prefix + option text */}
              <span>
                <span className="font-semibold">{OPTION_LETTERS[idx]}.</span>{" "}
                {option}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
