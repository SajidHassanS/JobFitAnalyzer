"use client";

// ---------------------------------------------------------------------------
// app/results/layout.tsx — Shared layout for scan overview
// ---------------------------------------------------------------------------

import { useRouter } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSessionItem, STORAGE_KEYS } from "@/lib/utils/session-storage";
import { downloadReport } from "@/lib/utils/download-report";
import type { AnalysisResponse } from "@/types";

export default function ResultsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  function handleBack() {
    router.push("/");
  }

  async function handleDownload() {
    const result = getSessionItem<AnalysisResponse>(STORAGE_KEYS.ANALYSIS_RESULT);
    const id = getSessionItem<string>(STORAGE_KEYS.ANALYSIS_ID);
    if (result && id) {
      await downloadReport(id, result, `resume-scan-overview-${id}.pdf`, "pdf-content-results");
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] px-4 py-8 md:px-8 lg:px-12">
      <div className="mx-auto max-w-[900px]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBack}
              className="gap-1.5"
              id="results-back-button"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-xl font-bold text-[#1f2740]">
                Resume Scan Overview
              </h1>
              <p className="text-xs text-[#6b7280]">
                Here&apos;s a quick overview of your resume scan
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="default"
            onClick={handleDownload}
            className="gap-2"
            id="download-scan-button"
          >
            <Download className="h-4 w-4" />
            Download Scan
          </Button>
        </div>

        {/* Content */}
        <div id="pdf-content-results">
          {children}
        </div>
      </div>
    </div>
  );
}
