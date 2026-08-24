"""
Assessment service.

Orchestrates:
1. Building the 25-question assessment for an Analysis's matched skills
   (equal distribution across skills, 70% medium / 30% easy), sourcing
   from the Question Bank first and only calling Claude for the shortfall.
2. Deterministic grading of submitted answers — no AI involved here at all.
"""
import math
import uuid
from collections import defaultdict
from typing import List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.exceptions import InsufficientQuestionBankError, NotFoundError
from app.logging_config import get_logger
from app.models.analysis import Analysis, AnalysisStatus
from app.models.assessment import Assessment, AssessmentQuestion, Difficulty
from app.schemas.assessment import (
    AssessmentAnswerSubmission,
    AssessmentQuestionOut,
    MCQItem,
    SkillAccuracy,
)
from app.services.mcq_generation_service import MCQGenerationService
from app.services.question_bank_service import QuestionBankService

logger = get_logger(__name__)


def _distribute_questions(skills: List[str], total: int) -> dict[str, int]:
    """Equal distribution of `total` questions across `skills`, remainder
    given to the first skills so the total always sums exactly."""
    if not skills:
        return {}
    base = total // len(skills)
    remainder = total % len(skills)
    allocation = {}
    for i, skill in enumerate(skills):
        allocation[skill] = base + (1 if i < remainder else 0)
    return allocation


def _split_difficulty(count: int) -> dict[Difficulty, int]:
    """70% medium / 30% easy split for a per-skill question count."""
    medium = round(count * settings.ASSESSMENT_MEDIUM_RATIO)
    easy = count - medium
    return {Difficulty.MEDIUM: medium, Difficulty.EASY: easy}


class AssessmentService:
    def __init__(
        self,
        db: AsyncSession,
        question_bank_service: QuestionBankService,
        mcq_generation_service: MCQGenerationService,
    ) -> None:
        self._db = db
        self._bank = question_bank_service
        self._mcq_gen = mcq_generation_service

    async def _get_analysis(self, analysis_id: uuid.UUID) -> Analysis:
        stmt = select(Analysis).where(Analysis.id == analysis_id)
        result = await self._db.execute(stmt)
        analysis = result.scalar_one_or_none()
        if analysis is None:
            raise NotFoundError(f"Analysis {analysis_id} not found")
        return analysis

    async def generate_assessment(self, analysis_id: uuid.UUID) -> Assessment:
        analysis = await self._get_analysis(analysis_id)
        if not analysis.cv_analysis_result:
            raise InsufficientQuestionBankError(
                "CV analysis must be completed before generating an assessment"
            )

        matched_skills: List[str] = analysis.cv_analysis_result.get("matched_skills", [])
        if not matched_skills:
            raise InsufficientQuestionBankError(
                "No matched skills available to build an assessment from"
            )

        total_questions = settings.ASSESSMENT_TOTAL_QUESTIONS
        per_skill_allocation = _distribute_questions(matched_skills, total_questions)

        assessment = Assessment(analysis_id=analysis.id)
        self._db.add(assessment)
        await self._db.flush()

        order_index = 0
        for skill, skill_count in per_skill_allocation.items():
            difficulty_split = _split_difficulty(skill_count)

            for difficulty, needed in difficulty_split.items():
                if needed <= 0:
                    continue

                available = await self._bank.count_available(skill, difficulty)
                shortfall = max(0, needed - available)

                if shortfall > 0:
                    logger.info(
                        "question_bank_shortfall_generating",
                        skill=skill,
                        difficulty=difficulty.value,
                        shortfall=shortfall,
                    )
                    generated: List[MCQItem] = await self._mcq_gen.generate_questions(
                        skill=skill, difficulty=difficulty, count=shortfall
                    )
                    await self._bank.save_generated_questions(skill, generated)

                bank_items = await self._bank.get_questions(skill, difficulty, needed)
                for item in bank_items:
                    self._db.add(
                        AssessmentQuestion(
                            assessment_id=assessment.id,
                            question_bank_item_id=item.id,
                            order_index=order_index,
                            skill=skill,
                            difficulty=item.difficulty,
                            question_text=item.question_text,
                            options=item.options,
                            correct_answer_index=item.correct_answer_index,
                            explanation=item.explanation,
                        )
                    )
                    order_index += 1

        analysis.status = AnalysisStatus.ASSESSMENT_GENERATED
        await self._db.flush()
        await self._db.refresh(assessment)
        return assessment

    async def submit_answers(
        self, analysis_id: uuid.UUID, answers: List[AssessmentAnswerSubmission]
    ) -> tuple[Assessment, float, List[SkillAccuracy]]:
        analysis = await self._get_analysis(analysis_id)
        stmt = select(Assessment).where(Assessment.analysis_id == analysis_id)
        result = await self._db.execute(stmt)
        assessment = result.scalar_one_or_none()
        if assessment is None:
            raise NotFoundError(f"No assessment found for analysis {analysis_id}")
        if assessment.submitted:
            raise NotFoundError("Assessment has already been submitted")  # 404-style guard; see router for 409 mapping

        answers_by_question_id = {a.question_id: a.selected_answer_index for a in answers}

        skill_stats: dict[str, dict[str, int]] = defaultdict(lambda: {"correct": 0, "total": 0})
        total_correct = 0

        for question in assessment.questions:
            selected = answers_by_question_id.get(question.id)
            question.selected_answer_index = selected
            is_correct = selected is not None and selected == question.correct_answer_index
            question.is_correct = is_correct

            skill_stats[question.skill]["total"] += 1
            if is_correct:
                skill_stats[question.skill]["correct"] += 1
                total_correct += 1

        total_questions = len(assessment.questions)
        assessment_score = round((total_correct / total_questions) * 100, 2) if total_questions else 0.0

        skill_wise_accuracy = [
            SkillAccuracy(
                skill=skill,
                correct=stats["correct"],
                total=stats["total"],
                accuracy_percent=round((stats["correct"] / stats["total"]) * 100, 2) if stats["total"] else 0.0,
            )
            for skill, stats in skill_stats.items()
        ]

        assessment.submitted = True
        analysis.assessment_score = assessment_score
        analysis.assessment_breakdown = {
            "total_correct": total_correct,
            "total_incorrect": total_questions - total_correct,
            "total_questions": total_questions,
            "skill_wise_accuracy": [s.model_dump() for s in skill_wise_accuracy],
        }
        analysis.status = AnalysisStatus.ASSESSMENT_SUBMITTED

        await self._db.flush()
        return assessment, assessment_score, skill_wise_accuracy

    @staticmethod
    def to_candidate_facing_questions(assessment: Assessment) -> List[AssessmentQuestionOut]:
        """Strips correct_answer_index/explanation before returning to the candidate."""
        return [
            AssessmentQuestionOut(
                id=q.id,
                order_index=q.order_index,
                skill=q.skill,
                difficulty=q.difficulty,
                question=q.question_text,
                options=q.options,
            )
            for q in assessment.questions
        ]


def get_assessment_service(
    db: AsyncSession,
    question_bank_service: QuestionBankService,
    mcq_generation_service: MCQGenerationService,
) -> AssessmentService:
    return AssessmentService(db, question_bank_service, mcq_generation_service)
