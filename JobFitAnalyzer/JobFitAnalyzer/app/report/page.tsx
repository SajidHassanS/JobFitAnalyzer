"use client";

// ---------------------------------------------------------------------------
// app/report/page.tsx — Master final report view
// ---------------------------------------------------------------------------

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FullReport } from "@/components/report/full-report";
import { useReport } from "@/hooks/use-report";
import { downloadReport } from "@/lib/utils/download-report";
import { getSessionItem } from "@/lib/utils/session-storage";
import { STORAGE_KEYS } from "@/lib/utils/session-storage";
import type { AnalysisResponse } from "@/types";

export default function ReportPage() {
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

  // We need to fetch the original analysisResult from session storage because
  // the backend's master report payload currently omits `cv_fit_breakdown`,
  // which causes the circular progress rings in ScoreOverview to render blank (0%).
  // We inject it manually here until the backend includes it natively.
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  useEffect(() => {
    const result = getSessionItem<AnalysisResponse>(STORAGE_KEYS.ANALYSIS_RESULT);
    if (result) {
      setAnalysisResult(result);
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse-soft">
          <Loader2 className="h-10 w-10 text-[#90B200] animate-spin" />
          <p className="text-sm font-medium text-[#6b7280]">
            Compiling your final report...
          </p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-base font-semibold text-[#1f2740] mb-2">
            Failed to load report
          </p>
          <p className="text-sm text-[#6b7280] mb-4">
            {error?.message ?? "Please try again."}
          </p>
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
    await downloadReport(report.analysis_id, report, `job-fit-full-report-${report.analysis_id}.pdf`, "pdf-content-report");
  }

  // Inject missing breakdown scores from session storage since the master backend report payload omits them
  const enrichedReport = {
    ...report,
    cv_fit_breakdown: analysisResult?.cv_fit_breakdown || (report as any).cv_fit_breakdown,
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] px-4 py-8 md:px-8 lg:px-12">
      <div className="mx-auto max-w-[960px]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/results/overview")}
              className="gap-1.5"
              id="report-back-button"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-xl font-bold text-[#1f2740]">
                All Result Score
              </h1>
              <p className="text-xs text-[#6b7280]">
                Here&apos;s an overview of your job fit report
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="default"
            onClick={handleDownload}
            className="gap-2"
            id="download-report-button"
          >
            <Download className="h-4 w-4" />
            Download Report
          </Button>
        </div>

        <div id="pdf-content-report">
          <FullReport data={enrichedReport as any} />
        </div>
      </div>
    </div>
  );
}
