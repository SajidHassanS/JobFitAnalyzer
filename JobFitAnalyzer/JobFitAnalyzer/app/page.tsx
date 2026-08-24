"use client";

// ---------------------------------------------------------------------------
// app/page.tsx — Screen 1: Upload page (thin wiring layer)
// ---------------------------------------------------------------------------

import { useRouter } from "next/navigation";
import { UploadForm } from "@/components/upload/upload-form";
import { useAnalyze } from "@/hooks/use-analyze";
import { setSessionItem, STORAGE_KEYS } from "@/lib/utils/session-storage";
import type { AnalysisCreatePayload } from "@/types";

export default function UploadPage() {
  const router = useRouter();
  const analyze = useAnalyze();

  function handleSubmit(payload: AnalysisCreatePayload) {
    analyze.mutate(payload, {
      onSuccess: (result) => {
        // Store result and analysis_id in sessionStorage
        setSessionItem(STORAGE_KEYS.ANALYSIS_RESULT, result);
        setSessionItem(STORAGE_KEYS.ANALYSIS_ID, result.id);
        router.push("/results/overview");
      },
    });
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] px-4 py-8 md:px-8 lg:px-12">
      <div className="mx-auto max-w-[700px]">
        {analyze.isError && (
          <div className="mb-6 rounded-[12px] bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {analyze.error.message || "Failed to analyze resume. Please check backend status."}
          </div>
        )}
        <UploadForm onSubmit={handleSubmit} isLoading={analyze.isPending} />
      </div>
    </div>
  );
}
