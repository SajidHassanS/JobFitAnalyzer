"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Loader2, BarChart3, FileText, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  MOCK_JOB_DESCRIPTION,
  MOCK_CV,
  MOCK_FIT_RESULT,
  type FitResult,
} from "@/mock/job-data";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns a Tailwind bg color class based on a 0-100 score. */
function scoreColor(score: number): string {
  if (score >= 70) return "bg-[#90B200]";
  if (score >= 50) return "bg-amber-400";
  return "bg-red-400";
}

/** Returns a text color class based on a 0-100 score. */
function scoreTextColor(score: number): string {
  if (score >= 70) return "text-[#90B200]";
  if (score >= 50) return "text-amber-500";
  return "text-red-500";
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface BreakdownBarProps {
  label: string;
  score: number;
}

function BreakdownBar({ label, score }: BreakdownBarProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#1f2740]">{label}</span>
        <span className={cn("text-sm font-bold", scoreTextColor(score))}>
          {score}%
        </span>
      </div>
      {/* Track */}
      <div className="h-2.5 w-full rounded-full bg-[#edf0e8] overflow-hidden">
        {/* Fill — animated width */}
        <div
          className={cn("h-full rounded-full transition-all duration-700 ease-out", scoreColor(score))}
          style={{ width: `${score}%` }}
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label} score: ${score}%`}
        />
      </div>
    </div>
  );
}

interface SkillTagProps {
  label: string;
  type: "matched" | "missing";
}

function SkillTag({ label, type }: SkillTagProps) {
  const isMatched = type === "matched";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium",
        isMatched
          ? "bg-[#f5f8ed] text-[#5a7200] border border-[#c8e066]"
          : "bg-red-50 text-red-700 border border-red-200"
      )}
    >
      {isMatched ? (
        <CheckCircle2 className="w-3 h-3 shrink-0" />
      ) : (
        <XCircle className="w-3 h-3 shrink-0" />
      )}
      {label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// FitScoreBadge
// ---------------------------------------------------------------------------

interface FitScoreBadgeProps {
  score: number;
  matchLevel: string;
}

function FitScoreBadge({ score, matchLevel }: FitScoreBadgeProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      {/* Circle */}
      <div
        className={cn(
          "relative flex items-center justify-center w-32 h-32 rounded-full border-8",
          score >= 70
            ? "border-[#90B200] text-[#90B200]"
            : score >= 50
            ? "border-amber-400 text-amber-500"
            : "border-red-400 text-red-500"
        )}
      >
        <div className="text-center">
          <p className="text-3xl font-extrabold leading-none">{score}%</p>
          <p className="text-xs font-medium mt-0.5 text-[#6b7280]">Match</p>
        </div>
      </div>
      {/* Label pill */}
      <span
        className={cn(
          "px-4 py-1 rounded-full text-sm font-semibold",
          score >= 70
            ? "bg-[#f5f8ed] text-[#5a7200]"
            : score >= 50
            ? "bg-amber-50 text-amber-700"
            : "bg-red-50 text-red-700"
        )}
      >
        {matchLevel}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ResultsPanel
// ---------------------------------------------------------------------------

interface ResultsPanelProps {
  result: FitResult;
  onReset: () => void;
}

function ResultsPanel({ result, onReset }: ResultsPanelProps) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      {/* ---- Score + Breakdown row ---- */}
      <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Score badge */}
          <div className="shrink-0">
            <FitScoreBadge
              score={result.fit_score}
              matchLevel={result.match_level}
            />
          </div>

          {/* Divider — vertical on desktop, horizontal on mobile */}
          <div className="hidden md:block w-px bg-[#edf0e8] self-stretch" />
          <div className="block md:hidden w-full h-px bg-[#edf0e8]" />

          {/* Breakdown bars */}
          <div className="flex-1 w-full flex flex-col gap-4">
            <h2 className="text-base font-semibold text-[#1f2740] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#90B200]" />
              Score Breakdown
            </h2>
            <BreakdownBar label="Technical Skills" score={result.breakdown.technical} />
            <BreakdownBar label="Experience" score={result.breakdown.experience} />
            <BreakdownBar label="Education" score={result.breakdown.education} />
            <BreakdownBar label="Soft Skills" score={result.breakdown.soft_skills} />
          </div>
        </div>
      </div>

      {/* ---- Skills row ---- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Matched skills */}
        <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-base font-semibold text-[#1f2740] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#90B200]" />
            Matched Skills
            <span className="ml-auto text-xs font-medium bg-[#f5f8ed] text-[#5a7200] px-2 py-0.5 rounded-full">
              {result.matched_skills.length}
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {result.matched_skills.map((skill) => (
              <SkillTag key={skill} label={skill} type="matched" />
            ))}
          </div>
        </div>

        {/* Missing skills */}
        <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-base font-semibold text-[#1f2740] flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-400" />
            Missing Skills
            <span className="ml-auto text-xs font-medium bg-red-50 text-red-600 px-2 py-0.5 rounded-full">
              {result.missing_skills.length}
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {result.missing_skills.map((skill) => (
              <SkillTag key={skill} label={skill} type="missing" />
            ))}
          </div>
        </div>
      </div>

      {/* ---- Extra matches row ---- */}
      <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className={cn("w-5 h-5 rounded-full flex items-center justify-center shrink-0", result.experience_match ? "bg-[#f5f8ed]" : "bg-red-50")}>
              {result.experience_match ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#90B200]" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-red-400" />
              )}
            </span>
            <span className="text-[#1f2740] font-medium">Experience requirement</span>
            <span className={cn("font-semibold", result.experience_match ? "text-[#90B200]" : "text-red-500")}>
              {result.experience_match ? "Met" : "Not met"}
            </span>
          </div>
          <div className="hidden sm:block w-px bg-[#edf0e8]" />
          <div className="flex items-center gap-2 text-sm">
            <span className={cn("w-5 h-5 rounded-full flex items-center justify-center shrink-0", result.education_match ? "bg-[#f5f8ed]" : "bg-red-50")}>
              {result.education_match ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#90B200]" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-red-400" />
              )}
            </span>
            <span className="text-[#1f2740] font-medium">Education requirement</span>
            <span className={cn("font-semibold", result.education_match ? "text-[#90B200]" : "text-red-500")}>
              {result.education_match ? "Met" : "Not met"}
            </span>
          </div>
        </div>
      </div>

      {/* ---- Recommendation ---- */}
      <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm flex flex-col gap-3">
        <h2 className="text-base font-semibold text-[#1f2740]">Recommendation</h2>
        <p className="text-sm text-[#6b7280] leading-relaxed">{result.recommendation}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button variant="outline" size="default">
            Improve Your CV
          </Button>
          <Button variant="ghost" size="default" onClick={onReset}>
            Analyze Again
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

type AnalysisState = "idle" | "loading" | "done";

export default function JobFitAnalyzerPage() {
  const [jobDescription, setJobDescription] = useState(MOCK_JOB_DESCRIPTION);
  const [cv, setCv] = useState(MOCK_CV);
  const [state, setState] = useState<AnalysisState>("idle");
  const [result, setResult] = useState<FitResult | null>(null);

  function handleAnalyze() {
    if (!jobDescription.trim() || !cv.trim()) return;
    setState("loading");
    setResult(null);

    // Simulate API call — replace with real fetch() in production
    setTimeout(() => {
      setResult(MOCK_FIT_RESULT);
      setState("done");
    }, 1500);
  }

  function handleReset() {
    setState("idle");
    setResult(null);
  }

  return (
    <main className="min-h-screen bg-[#fafbf7] px-4 py-10 md:px-8 lg:px-16">
      <div className="max-w-5xl mx-auto flex flex-col gap-8">

        {/* ---- Header ---- */}
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#1f2740] tracking-tight">
            Job Fit Analyzer
          </h1>
          <p className="text-[#6b7280] text-base md:text-lg">
            Compare your CV against any job description and get an instant fit score.
          </p>
        </div>

       {/* ---- Input panels ---- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Job Description */}
          <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm flex flex-col gap-3">
            <label
              htmlFor="job-description"
              className="flex items-center gap-2 text-sm font-semibold text-[#1f2740]"
            >
              <FileText className="w-4 h-4 text-[#90B200]" />
              Job Description
            </label>
            <textarea
              id="job-description"
              className="flex-1 min-h-[280px] w-full resize-none rounded-[12px] border border-[#edf0e8] bg-[#fafbf7] px-4 py-3 text-sm text-[#1f2740] placeholder:text-[#6b7280] focus:outline-none focus:ring-2 focus:ring-[#90B200] focus:ring-offset-1 leading-relaxed"
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            <div className="flex justify-end">
              <span className="text-xs text-[#6b7280]">
                {jobDescription.length} characters
              </span>
            </div>
          </div>

          {/* CV */}
          <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm flex flex-col gap-3">
            <label
              htmlFor="cv"
              className="flex items-center gap-2 text-sm font-semibold text-[#1f2740]"
            >
              <User className="w-4 h-4 text-[#90B200]" />
              Your CV
            </label>
            <textarea
              id="cv"
              className="flex-1 min-h-[280px] w-full resize-none rounded-[12px] border border-[#edf0e8] bg-[#fafbf7] px-4 py-3 text-sm text-[#1f2740] placeholder:text-[#6b7280] focus:outline-none focus:ring-2 focus:ring-[#90B200] focus:ring-offset-1 leading-relaxed"
              placeholder="Paste your CV or resume text here..."
              value={cv}
              onChange={(e) => setCv(e.target.value)}
            />
            <div className="flex justify-end">
              <span className="text-xs text-[#6b7280]">
                {cv.length} characters
              </span>
            </div>
          </div>
        </div>

        {/* ---- Analyze button ---- */}
        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={handleAnalyze}
            disabled={state === "loading" || !jobDescription.trim() || !cv.trim()}
            loading={state === "loading"}
            className="min-w-[200px]"
          >
            {state === "loading" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing your fit...
              </>
            ) : (
              "Analyze Fit"
            )}
          </Button>
        </div>

        {/* ---- Loading state ---- */}
        {state === "loading" && (
          <div className="rounded-[16px] border border-[#edf0e8] bg-white p-10 shadow-sm flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-[#edf0e8] border-t-[#90B200] animate-spin" />
            <p className="text-sm text-[#6b7280] font-medium">
              Analyzing your fit against the job description...
            </p>
          </div>
        )}

        {/* ---- Results ---- */}
        {state === "done" && result && (
          <ResultsPanel result={result} onReset={handleReset} />
        )}
      </div>
    </main>
  );
}
