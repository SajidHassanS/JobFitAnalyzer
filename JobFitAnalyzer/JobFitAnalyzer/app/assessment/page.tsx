"use client";

// ---------------------------------------------------------------------------
// app/assessment/page.tsx — Screen 3: Skill Verification Test
// ---------------------------------------------------------------------------

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ArrowRight, ClipboardCheck } from "lucide-react";
import { SkillVerification } from "@/components/assessment/skill-verification";
import { JobFitModal } from "@/components/assessment/job-fit-modal";
import { useAssessment } from "@/hooks/use-assessment";
import { useSubmitAssessment } from "@/hooks/use-submit-assessment";
import { getSessionItem, setSessionItem, STORAGE_KEYS } from "@/lib/utils/session-storage";
import type { AssessmentSubmitResponse } from "@/types";

export default function AssessmentPage() {
  const router = useRouter();
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [modalResult, setModalResult] = useState<AssessmentSubmitResponse | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const id = getSessionItem<string>(STORAGE_KEYS.ANALYSIS_ID);

    // Check if assessment was already completed in this session
    const completed = getSessionItem<AssessmentSubmitResponse>(STORAGE_KEYS.ASSESSMENT_RESULT);
    if (completed) {
      router.replace("/results/overview");
      return;
    }

    if (id) {
      setAnalysisId(id);
    }
    setIsCheckingSession(false);
  }, [router]);

  const { data: assessment, isLoading, error } = useAssessment(hasStarted ? analysisId : null);
  const submitMutation = useSubmitAssessment();

  function handleSubmit(payload: Parameters<typeof submitMutation.mutate>[0]) {
    submitMutation.mutate(payload, {
      onSuccess: (result) => {
        setSessionItem(STORAGE_KEYS.ASSESSMENT_RESULT, result);
        setModalResult(result);
        setShowModal(true);
      },
    });
  }

  // 1. Loading State while checking session
  if (isCheckingSession) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-[#90B200] animate-spin" />
      </div>
    );
  }

  // 2. Locked Screen View (When no CV/JD analysis exists yet)
  if (!analysisId) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-gray-100 shadow-sm text-center">
          <div className="w-16 h-16 bg-[#f4f7e6] text-[#90B200] rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-bold text-[#1f2740] mb-2">
            Skill Verification Locked
          </h2>

          <p className="text-sm text-[#6b7280] mb-6 leading-relaxed">
            Please upload and analyze your CV and Job Description first to generate your custom skill assessment questions.
          </p>

          <button
            onClick={() => router.push("/")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#90B200] px-5 py-3 text-sm font-semibold text-white hover:bg-[#7e9c00] transition-colors shadow-sm"
          >
            <span>Go to CV & JD Upload</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // 3. Start Assessment Screen (includes Loading state)
  if (analysisId && (!hasStarted || isLoading)) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-gray-100 shadow-sm text-center">
          <div className="w-16 h-16 bg-[#f4f7e6] text-[#90B200] rounded-full flex items-center justify-center mx-auto mb-4">
            {isLoading ? <Loader2 className="w-8 h-8 animate-spin" /> : <ClipboardCheck className="w-8 h-8" />}
          </div>

          <h2 className="text-xl font-bold text-[#1f2740] mb-2">
            {isLoading ? "Generating Assessment..." : "Skill Verification Ready"}
          </h2>

          <p className="text-sm text-[#6b7280] mb-6 leading-relaxed">
            {isLoading 
              ? "Please wait while our AI creates custom questions based on your profile."
              : "We've analyzed your profile. Click below to generate your custom skill assessment."}
          </p>

          <button
            onClick={() => setHasStarted(true)}
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#90B200] px-5 py-3 text-sm font-semibold text-white hover:bg-[#7e9c00] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{isLoading ? "Generating..." : "Generate Assessment"}</span>
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  }

  // 4. Error State
  if (error || !assessment) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-base font-semibold text-[#1f2740] mb-2">
            Failed to load assessment
          </p>
          <p className="text-sm text-[#6b7280] mb-4">
            {error?.message ?? "Please make sure an active CV analysis exists."}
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

  // 5. Normal Assessment Test View
  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#fafbf7] px-4 py-8 md:px-8 lg:px-12">
      <div className="mx-auto max-w-[960px]">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#1f2740]">
            Skill Verification Test
          </h1>
          <p className="text-sm text-[#6b7280] mt-1">
            Test your skills with multiple choice questions designed to verify technical proficiency.
          </p>
        </div>

        {submitMutation.isError && (
          <div className="mb-6 rounded-[12px] bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {submitMutation.error.message || "Failed to submit assessment answers."}
          </div>
        )}

        <SkillVerification
          assessment={assessment}
          onSubmit={handleSubmit}
          isSubmitting={submitMutation.isPending}
        />

        <JobFitModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          result={modalResult}
        />
      </div>
    </div>
  );
}