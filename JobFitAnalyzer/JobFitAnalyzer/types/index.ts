// ---------------------------------------------------------------------------
// types/index.ts — API contract for JobFitAnalyzer (FastAPI Backend)
// ---------------------------------------------------------------------------

// ── Generic API Response Envelope ──────────────────────────────────────────
export interface APIResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

// ── Analysis Schemas ───────────────────────────────────────────────────────

export interface AnalysisCreatePayload {
  resume_file_url: string;
  job_title: string;
  job_description: string;
}

export interface RubricRequirement {
  requirement: string;
  level: "critical" | "important" | "optional";
  matched: boolean;
  rationale: string;
}

export interface ResumeSectionScore {
  section: string;
  score: number;
  notes: string;
}

export interface ExperienceAnalysis {
  total_years_experience?: number;
  relevant_years_experience?: number;
  seniority_level: string;
  role_alignment_notes: string;
}

export interface EducationAnalysis {
  meets_minimum_requirement: boolean;
  highest_degree?: string;
  field_relevance_notes: string;
}

export interface ResumeHealth {
  overall_health_score: number;
  formatting_issues: string[];
  clarity_issues: string[];
  ats_compatibility_notes: string;
}

export interface CVAnalysisResult {
  required_skills: string[];
  preferred_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  matched_keywords: string[];
  missing_keywords: string[];
  resume_health: ResumeHealth;
  resume_section_scores: ResumeSectionScore[];
  experience_analysis: ExperienceAnalysis;
  education_analysis: EducationAnalysis;
  strengths: string[];
  weaknesses: string[];
  evaluation_rubric: RubricRequirement[];
}

export interface CVFitBreakdown {
  component_scores_0_to_1: Record<string, number>;
  component_weights: Record<string, number>;
  rubric_ledger: Array<Record<string, unknown>>;
  cv_fit_score_0_to_100: number;
}

export interface AnalysisResponse {
  id: string;
  status: string;
  job_title: string;
  candidate_name: string;
  cv_analysis_result?: CVAnalysisResult;
  semantic_similarity_score?: number;
  cv_fit_score?: number;
  cv_fit_breakdown?: CVFitBreakdown;
}

// ── Assessment Schemas ─────────────────────────────────────────────────────

export type SkillLevel = "good" | "normal" | "weak";

export interface AssessmentQuestionOut {
  id: string;
  order_index: number;
  skill: string;
  difficulty: string;
  question: string;
  options: string[];
}

export interface AssessmentGenerateResponse {
  assessment_id: string;
  analysis_id: string;
  total_questions: number;
  questions: AssessmentQuestionOut[];
}

export interface AssessmentAnswerSubmission {
  question_id: string;
  selected_answer_index: number;
}

export interface AssessmentSubmitPayload {
  analysis_id: string;
  answers: AssessmentAnswerSubmission[];
}

export interface SkillAccuracy {
  skill: string;
  correct: number;
  total: number;
  accuracy_percent: number;
}

export interface AssessmentSubmitResponse {
  assessment_id: string;
  analysis_id: string;
  assessment_score: number;
  total_correct: number;
  total_incorrect: number;
  total_questions: number;
  skill_wise_accuracy: SkillAccuracy[];
}

// ── Report Schemas ─────────────────────────────────────────────────────────

export interface CandidateSummary {
  full_name: string;
  email: string;
  job_title_applied: string;
  seniority_level?: string;
}

export interface ScoreDeductionEntry {
  requirement: string;
  level: string;
  matched: boolean;
  weight: number;
  contribution: number;
}

export interface ScoreDeductionReport {
  entries: ScoreDeductionEntry[];
  max_possible_points: number;
  points_earned: number;
}

export interface SkillGapAnalysis {
  missing_critical_skills: string[];
  missing_important_skills: string[];
  missing_optional_skills: string[];
}

export interface LearningTimelineItem {
  skill: string;
  estimated_weeks: number;
  resources: string[];
}

export interface ImprovementPlanDay {
  day_range: string;
  focus_area: string;
  action_items: string[];
}

export interface ReportResponse {
  analysis_id: string;
  candidate_summary: CandidateSummary;
  cv_analysis_section: Record<string, unknown>;
  assessment_analysis_section?: Record<string, unknown>;
  score_deduction_report: ScoreDeductionReport;
  resume_health: Record<string, unknown>;
  skill_gap_analysis: SkillGapAnalysis;
  cv_fit_score: number;
  assessment_score?: number;
  final_job_fit_score?: number;
  recruiter_recommendation: string;
  candidate_recommendation: string;
  learning_timeline: LearningTimelineItem[];
  improvement_plan_30_day: ImprovementPlanDay[];
}

// ── UI Helper Types ────────────────────────────────────────────────────────

export interface StrengthGapItem {
  icon: "check" | "x";
  text: string;
}
