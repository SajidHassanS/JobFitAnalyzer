"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Upload, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// FileUpload — drag-and-drop with client-side validation (.pdf/.docx, ≤5MB)
// ---------------------------------------------------------------------------

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  className?: string;
}

export function FileUpload({
  onFileSelect,
  selectedFile,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validateFile(file: File): string | null {
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(ext) && !ACCEPTED_TYPES.includes(file.type)) {
      return "Only .pdf and .docx files are accepted.";
    }
    if (file.size > MAX_SIZE_BYTES) {
      return "File size must be under 5 MB.";
    }
    return null;
  }

  function handleFile(file: File) {
    const err = validateFile(file);
    if (err) {
      setError(err);
      onFileSelect(null);
      return;
    }
    setError(null);
    onFileSelect(file);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
  }

  function handleRemove() {
    setError(null);
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {selectedFile ? (
        <div className="flex items-center gap-3 rounded-[12px] border border-[#edf0e8] bg-[#fafbf7] px-4 py-3">
          <FileText className="h-5 w-5 shrink-0 text-[#90B200]" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#1f2740] truncate">
              {selectedFile.name}
            </p>
            <p className="text-xs text-[#6b7280]">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#6b7280] transition-colors hover:bg-red-50 hover:text-red-500"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "flex cursor-pointer items-center justify-between rounded-[12px] border border-dashed px-4 py-3.5 transition-colors",
            isDragOver
              ? "border-[#90B200] bg-[#f5f8ed]"
              : "border-[#edf0e8] bg-[#fafbf7] hover:border-[#90B200] hover:bg-[#f5f8ed]",
          )}
          role="button"
          tabIndex={0}
          aria-label="Upload CV file"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <span className="text-sm text-[#6b7280]">Upload CV</span>
          <Upload className="h-5 w-5 text-[#90B200]" />
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
      />
      {error && (
        <p className="text-xs text-red-500 font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
