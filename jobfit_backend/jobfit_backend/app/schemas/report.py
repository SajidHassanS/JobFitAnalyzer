"""Schemas for GET /report/{analysis_id}."""
import uuid
from typing import List, Optional

from pydantic import BaseModel


class CandidateSummary(BaseModel):
    full_name: str
    email: str
    job_title_applied: str
    seniority_level: Optional[str] = None


class ScoreDeductionEntry(BaseModel):
    requirement: str
    level: str
    matched: bool
    weight: float
    contribution: float


class ScoreDeductionReport(BaseModel):
    entries: List[ScoreDeductionEntry]
    max_possible_points: float
    points_earned: float


class SkillGapAnalysis(BaseModel):
    missing_critical_skills: List[str]
    missing_important_skills: List[str]
    missing_optional_skills: List[str]


class LearningTimelineItem(BaseModel):
    skill: str
    estimated_weeks: int
    resources: List[str]


class ImprovementPlanDay(BaseModel):
    day_range: str
    focus_area: str
    action_items: List[str]


class ReportResponse(BaseModel):
    analysis_id: uuid.UUID
    candidate_summary: CandidateSummary
    cv_analysis_section: dict
    assessment_analysis_section: Optional[dict] = None
    score_deduction_report: ScoreDeductionReport
    resume_health: dict
    skill_gap_analysis: SkillGapAnalysis
    cv_fit_score: float
    assessment_score: Optional[float] = None
    final_job_fit_score: Optional[float] = None
    recruiter_recommendation: str
    candidate_recommendation: str
    learning_timeline: List[LearningTimelineItem]
    improvement_plan_30_day: List[ImprovementPlanDay]

    class Config:
        from_attributes = True
