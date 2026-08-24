"use client";

import { useState, useEffect } from "react";
import { Sparkles, ClipboardPaste } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { normalizeInput } from "@/lib/utils/sanitize";
import { getSessionItem, setSessionItem, removeSessionItem, STORAGE_KEYS } from "@/lib/utils/session-storage";
import type { AnalysisCreatePayload } from "@/types";

// ---------------------------------------------------------------------------
// UploadForm — Screen 1: Job Description & Resume Upload
// ---------------------------------------------------------------------------

export interface UploadFormProps {
  onSubmit: (payload: AnalysisCreatePayload) => void;
  isLoading: boolean;
}

// Module-level flag to detect hard refresh vs soft navigation
let sessionChecked = false;

export function UploadForm({ onSubmit, isLoading }: UploadFormProps) {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [inputMode, setInputMode] = useState<"file" | "paste">("file");

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!sessionChecked) {
      // Hard refresh or direct navigation: clear temp session storage
      removeSessionItem(STORAGE_KEYS.TEMP_JD);
      removeSessionItem(STORAGE_KEYS.TEMP_CV);
      sessionChecked = true;
    } else {
      // Soft navigation (e.g. Back button): restore from session storage
      const savedJd = getSessionItem<string>(STORAGE_KEYS.TEMP_JD);
      const savedCv = getSessionItem<string>(STORAGE_KEYS.TEMP_CV);
      
      if (savedJd) setJobDescription(savedJd);
      if (savedCv) {
        setResumeText(savedCv);
        setInputMode("paste");
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      setSessionItem(STORAGE_KEYS.TEMP_JD, jobDescription);
      setSessionItem(STORAGE_KEYS.TEMP_CV, inputMode === "paste" ? resumeText : "");
    }
  }, [jobDescription, resumeText, inputMode, isLoaded]);

  const hasJobDescription = jobDescription.trim().length >= 20;
  const hasResume = inputMode === "file" ? resumeFile !== null : resumeText.trim().length > 0;
  const canSubmit = hasJobDescription && hasResume && !isLoading;

  function handleSubmit() {
    if (!canSubmit) return;

    let resumeFileUrl = "inline://paste";
    if (inputMode === "file" && resumeFile) {
      resumeFileUrl = `upload://${resumeFile.name}`;
    }

    onSubmit({
      job_title: "Target Role", // Fallback value passed directly to backend
      job_description: normalizeInput(jobDescription),
      resume_file_url: resumeFileUrl,
    });
  }

  function handleClear() {
    setJobDescription("");
  }

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      setResumeText(text);
      if (text.trim()) setInputMode("paste");
    } catch {
      // Clipboard API not available or denied
    }
  }

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1f2740] mb-1">
          Job Description &amp; Resume Upload
        </h1>
        <p className="text-sm text-[#6b7280]">
          Submit your target role requirements and your latest profile for
          AI-driven compatibility assessment.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {/* Job Description */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1f2740]">
                Job Description <span className="text-red-500">*</span>
              </h2>
              <p className="text-xs text-[#6b7280] mt-0.5">
                Paste the job description for accurate analysis (at least 20 characters)
              </p>
            </div>
            {jobDescription && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-[#6b7280] hover:text-[#1f2740] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            id="job-description-input"
            className="w-full min-h-[120px] resize-none rounded-[12px] border border-[#edf0e8] bg-white px-4 py-3 text-sm text-[#1f2740] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#90B200] focus:ring-offset-1 leading-relaxed"
            placeholder="Enter job description here (minimum 20 characters)"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          {jobDescription.length > 0 && jobDescription.trim().length < 20 && (
            <p className="text-xs text-amber-600">
              Job description must be at least 20 characters ({jobDescription.trim().length}/20).
            </p>
          )}
        </div>

        {/* Resume Upload */}
        <div className="flex flex-col gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1f2740]">
              Upload Your Resume <span className="text-red-500">*</span>
            </h2>
            <p className="text-xs text-[#6b7280] mt-0.5">
              Upload your resume in PDF or DOCX format or paste your resume text.
            </p>
          </div>

          {/* File upload */}
          <FileUpload
            onFileSelect={(file) => {
              setResumeFile(file);
              if (file) setInputMode("file");
            }}
            selectedFile={inputMode === "file" ? resumeFile : null}
          />

          {/* OR divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#edf0e8]" />
            <span className="text-xs font-medium text-[#6b7280] uppercase">
              OR
            </span>
            <div className="flex-1 h-px bg-[#edf0e8]" />
          </div>

          {/* Paste resume */}
          <div className="relative">
            <textarea
              id="resume-text-input"
              className="w-full min-h-[100px] resize-none rounded-[12px] border border-[#edf0e8] bg-white px-4 py-3 pr-36 text-sm text-[#1f2740] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#90B200] focus:ring-offset-1 leading-relaxed"
              placeholder="Paste your resume text here..."
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                if (e.target.value.trim()) setInputMode("paste");
              }}
            />
            <button
              type="button"
              onClick={handlePaste}
              className="absolute right-3 top-3 flex items-center gap-1.5 rounded-[8px] border border-[#edf0e8] bg-white px-3 py-1.5 text-xs font-medium text-[#1f2740] transition-colors hover:bg-[#f5f8ed]"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              Paste Resume Text
            </button>
          </div>
        </div>

        {/* Analyze button */}
        <Button
          size="lg"
          onClick={handleSubmit}
          disabled={!canSubmit}
          loading={isLoading}
          className="w-full text-base"
          id="analyze-fit-button"
        >
          <Sparkles className="h-5 w-5" />
          {isLoading ? "Analyzing Fit..." : "Analyze Fit"}
        </Button>
      </div>
    </div>
  );
}