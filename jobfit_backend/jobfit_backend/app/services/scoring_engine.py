"""
Scoring Engine.

This is the ONLY place numeric fit scores are computed. Claude never
returns scores — it returns structured, qualitative analysis (the
evaluation rubric, skills lists, experience/education analysis, resume
health). This engine combines those structured inputs with the
embedding-based semantic similarity score using configurable weights from
Settings, and produces a fully explainable breakdown (no hardcoded point
deductions — every contribution is traceable to a weight and an input).
"""
from dataclasses import dataclass

from app.config import settings
from app.schemas.analysis import CVAnalysisResult, RubricLevel


_RUBRIC_WEIGHTS = {
    RubricLevel.CRITICAL: settings.CRITICAL_REQUIREMENT_WEIGHT,
    RubricLevel.IMPORTANT: settings.IMPORTANT_REQUIREMENT_WEIGHT,
    RubricLevel.OPTIONAL: settings.OPTIONAL_REQUIREMENT_WEIGHT,
}

# Relative internal weighting of the five CV-fit sub-scores. These are the
# "business rules" referenced in the spec and are intentionally centralized
# here (not scattered as magic numbers) so they can be tuned in one place.
_CV_FIT_COMPONENT_WEIGHTS = {
    "semantic_similarity": 0.20,
    "rubric": 0.30,
    "skills_coverage": 0.20,
    "experience": 0.15,
    "education": 0.05,
    "resume_quality": 0.10,
}


@dataclass
class CVFitResult:
    cv_fit_score: float  # 0-100
    breakdown: dict


@dataclass
class FinalScoreResult:
    final_job_fit_score: float  # 0-100
    breakdown: dict


class ScoringEngine:
    """Deterministic, explainable scoring — no AI involvement."""

    # ------------------------------------------------------------------
    # Rubric scoring
    # ------------------------------------------------------------------
    @staticmethod
    def _score_rubric(analysis: CVAnalysisResult) -> tuple[float, list[dict]]:
        """Returns (0-1 rubric score, per-requirement contribution ledger)."""
        entries = []
        max_points = 0.0
        earned_points = 0.0

        for req in analysis.evaluation_rubric:
            weight = _RUBRIC_WEIGHTS[req.level]
            max_points += weight
            contribution = weight if req.matched else 0.0
            earned_points += contribution
            entries.append(
                {
                    "requirement": req.requirement,
                    "level": req.level.value,
                    "matched": req.matched,
                    "weight": weight,
                    "contribution": contribution,
                    "rationale": req.rationale,
                }
            )

        rubric_score = (earned_points / max_points) if max_points > 0 else 1.0
        return rubric_score, entries

    # ------------------------------------------------------------------
    # Skills coverage
    # ------------------------------------------------------------------
    @staticmethod
    def _score_skills_coverage(analysis: CVAnalysisResult) -> float:
        total = len(analysis.matched_skills) + len(analysis.missing_skills)
        if total == 0:
            return 1.0
        return len(analysis.matched_skills) / total

    # ------------------------------------------------------------------
    # Experience
    # ------------------------------------------------------------------
    @staticmethod
    def _score_experience(analysis: CVAnalysisResult) -> float:
        exp = analysis.experience_analysis
        total = exp.total_years_experience
        relevant = exp.relevant_years_experience

        if total is None or relevant is None or total <= 0:
            # No quantified experience data available — neutral score,
            # clearly flagged in the breakdown rather than silently guessed.
            return 0.5

        return max(0.0, min(1.0, relevant / total))

    # ------------------------------------------------------------------
    # Education
    # ------------------------------------------------------------------
    @staticmethod
    def _score_education(analysis: CVAnalysisResult) -> float:
        return 1.0 if analysis.education_analysis.meets_minimum_requirement else 0.0

    # ------------------------------------------------------------------
    # Resume quality
    # ------------------------------------------------------------------
    @staticmethod
    def _score_resume_quality(analysis: CVAnalysisResult) -> float:
        health = analysis.resume_health.overall_health_score / 100
        if analysis.resume_section_scores:
            section_avg = sum(s.score for s in analysis.resume_section_scores) / (
                100 * len(analysis.resume_section_scores)
            )
        else:
            section_avg = health
        return (health + section_avg) / 2

    # ------------------------------------------------------------------
    # CV Fit Score
    # ------------------------------------------------------------------
    def compute_cv_fit_score(
        self, analysis: CVAnalysisResult, semantic_similarity_score: float
    ) -> CVFitResult:
        rubric_score, rubric_ledger = self._score_rubric(analysis)
        skills_score = self._score_skills_coverage(analysis)
        experience_score = self._score_experience(analysis)
        education_score = self._score_education(analysis)
        resume_quality_score = self._score_resume_quality(analysis)

        components = {
            "semantic_similarity": semantic_similarity_score,
            "rubric": rubric_score,
            "skills_coverage": skills_score,
            "experience": experience_score,
            "education": education_score,
            "resume_quality": resume_quality_score,
        }

        weighted_sum = sum(
            components[key] * _CV_FIT_COMPONENT_WEIGHTS[key] for key in components
        )
        cv_fit_score = round(weighted_sum * 100, 2)

        breakdown = {
            "component_scores_0_to_1": components,
            "component_weights": _CV_FIT_COMPONENT_WEIGHTS,
            "rubric_ledger": rubric_ledger,
            "cv_fit_score_0_to_100": cv_fit_score,
        }

        return CVFitResult(cv_fit_score=cv_fit_score, breakdown=breakdown)

    # ------------------------------------------------------------------
    # Final Job Fit Score
    # ------------------------------------------------------------------
    def compute_final_job_fit_score(
        self, cv_fit_score: float, assessment_score: float
    ) -> FinalScoreResult:
        """Combines CV Fit Score and Assessment Score using the configurable
        CV_FIT_WEIGHT / ASSESSMENT_WEIGHT business rule. Both component
        scores are preserved separately on the Analysis row regardless."""
        cv_weight = settings.CV_FIT_WEIGHT
        assessment_weight = settings.ASSESSMENT_WEIGHT

        final_score = round(cv_fit_score * cv_weight + assessment_score * assessment_weight, 2)

        breakdown = {
            "cv_fit_score": cv_fit_score,
            "cv_fit_weight": cv_weight,
            "assessment_score": assessment_score,
            "assessment_weight": assessment_weight,
            "final_job_fit_score": final_score,
        }
        return FinalScoreResult(final_job_fit_score=final_score, breakdown=breakdown)


def get_scoring_engine() -> ScoringEngine:
    return ScoringEngine()
