"use client";

// ---------------------------------------------------------------------------
// app/report/timeline/page.tsx — Screen 5: Personalized Learning Plan
// ---------------------------------------------------------------------------

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LearningTimeline } from "@/components/report/learning-timeline";
import { useReport } from "@/hooks/use-report";
import { downloadReport } from "@/lib/utils/download-report";
import { getSessionItem } from "@/lib/utils/session-storage";
import { STORAGE_KEYS } from "@/lib/utils/session-storage";

export default function TimelinePage() {
  const router = useRouter();
  const [analysisId, setAnalysisId] = useState<string | null>(null);

  useEffect(() => {
    const id = getSessionItem<string>(STORAGE_KEYS.ANALYSIS_ID);
    if (id) {
      setAnalysisId(id);
    } else {
      router.replace("/");
    }
  }, [router]);

  const { data: report, isLoading, error } = useReport(analysisId);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse-soft">
          <Loader2 className="h-10 w-10 text-[#90B200] animate-spin" />
          <p className="text-sm font-medium text-[#6b7280]">Generating your learning plan...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-base font-semibold text-[#1f2740] mb-2">Failed to load timeline</p>
          <p className="text-sm text-[#6b7280] mb-4">{error?.message ?? "Please try again."}</p>
          <button
            onClick={() => router.push("/")}
            className="rounded-[10px] bg-[#90B200] px-4 py-2 text-sm font-medium text-white hover:bg-[#7e9c00]"
          >
            Start New Analysis
          </button>
        </div>
      </div>
    );
  }

  async function handleDownload() {
    if (!report) return;
    await downloadReport(
      report.analysis_id,
      { learning_timeline: report.learning_timeline, improvement_plan_30_day: report.improvement_plan_30_day },
      `learning-timeline-${report.analysis_id}.pdf`,
      "pdf-content-timeline"
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] px-4 py-8 md:px-8 lg:px-12">
      <div className="mx-auto max-w-[960px]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              className="gap-1.5"
              id="timeline-back-button"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-xl font-bold text-[#1f2740]">
                Your Personalized Learning Plan
              </h1>
              <p className="text-xs text-[#6b7280]">
                Step-by-step plan to improve your skills based on your recent analysis.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="default"
            onClick={handleDownload}
            className="gap-2"
            id="download-timeline-button"
          >
            <Download className="h-4 w-4" />
            Download Timeline
          </Button>
        </div>

        {/* Timeline + Resources */}
        <div id="pdf-content-timeline">
          <LearningTimeline
            timeline={report.learning_timeline}
            improvementPlan={report.improvement_plan_30_day}
          />
        </div>

        {/* Bottom: Go to result dashboard */}
        <div className="mt-10 flex items-center justify-between rounded-[14px] border border-[#edf0e8] bg-white px-6 py-4 shadow-sm">
          <p className="text-sm text-[#6b7280]">
            If you want see overall score board
          </p>
          <Button
            variant="outline"
            size="default"
            onClick={() => router.push("/report")}
            className="gap-2 text-[#90B200] border-[#90B200] hover:bg-[#f5f8ed]"
            id="go-to-results-dashboard-button"
          >
            Go to result dashboard
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
