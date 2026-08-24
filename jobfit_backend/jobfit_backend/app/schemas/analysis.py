"""Schemas for the /analysis endpoint and the CV analysis stage."""
import enum
import uuid
from typing import List, Optional

from pydantic import BaseModel, Field

from app.models.analysis import AnalysisStatus


class RubricLevel(str, enum.Enum):
    CRITICAL = "critical"
    IMPORTANT = "important"
    OPTIONAL = "optional"


# ---------------------------------------------------------------------------
# Request
# ---------------------------------------------------------------------------
class AnalysisCreateRequest(BaseModel):
    """Candidate submission: resume file reference + job description."""

    resume_file_url: str = Field(..., description="URL/S3 key of the uploaded resume, passed to the Resume Parser Lambda")
    job_title: str = Field(..., min_length=2, max_length=255)
    job_description: str = Field(..., min_length=20)


# ---------------------------------------------------------------------------
# Claude's structured, non-scored CV analysis output
# ---------------------------------------------------------------------------
class RubricRequirement(BaseModel):
    requirement: str
    level: RubricLevel
    matched: bool
    rationale: str


class ResumeSectionScore(BaseModel):
    """Qualitative 0-100 completeness/quality score per resume section.
    These are section *health* indicators, not the fit score."""

    section: str
    score: int = Field(ge=0, le=100)
    notes: str


class ExperienceAnalysis(BaseModel):
    total_years_experience: Optional[float] = None
    relevant_years_experience: Optional[float] = None
    seniority_level: str
    role_alignment_notes: str


class EducationAnalysis(BaseModel):
    meets_minimum_requirement: bool
    highest_degree: Optional[str] = None
    field_relevance_notes: str


class ResumeHealth(BaseModel):
    overall_health_score: int = Field(ge=0, le=100)
    formatting_issues: List[str] = []
    clarity_issues: List[str] = []
    ats_compatibility_notes: str


class CVAnalysisResult(BaseModel):
    """
    Structured, unscored output from Claude for the CV Analysis stage.
    The backend uses this — together with the semantic similarity score —
    to compute the CV Fit Score. Claude never returns a numeric score here.
    """

    required_skills: List[str]
    preferred_skills: List[str]

    # Skills matched between CV and Job Description
    matched_skills: List[str]
    missing_skills: List[str]

    # Keywords matched between CV and Job Description
    matched_keywords: List[str]
    missing_keywords: List[str]

    resume_health: ResumeHealth
    resume_section_scores: List[ResumeSectionScore]
    experience_analysis: ExperienceAnalysis
    education_analysis: EducationAnalysis
    strengths: List[str]
    weaknesses: List[str]
    evaluation_rubric: List[RubricRequirement]


# ---------------------------------------------------------------------------
# Response
# ---------------------------------------------------------------------------
# class CVFitBreakdown(BaseModel):
#     semantic_similarity_score: float
#     rubric_score: float
#     skills_coverage_score: float
#     experience_score: float
#     education_score: float
#     resume_quality_score: float
#     weights_applied: dict
class CVFitBreakdown(BaseModel):
    component_scores_0_to_1: dict[str, float]
    component_weights: dict[str, float]
    rubric_ledger: List[dict]
    cv_fit_score_0_to_100: float


class AnalysisResponse(BaseModel):
    id: uuid.UUID
    status: AnalysisStatus
    job_title: str
    candidate_name: str
    cv_analysis_result: Optional[CVAnalysisResult] = None
    semantic_similarity_score: Optional[float] = None
    cv_fit_score: Optional[float] = None
    cv_fit_breakdown: Optional[CVFitBreakdown] = None

    class Config:
        from_attributes = True
