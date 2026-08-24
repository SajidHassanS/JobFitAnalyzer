"""Assessment router — POST /assessment/generate and POST /assessment/submit."""
import uuid

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_assessment_service_dep
from app.models.analysis import Analysis, AnalysisStatus

from app.schemas.assessment import (
    AssessmentGenerateResponse,
    AssessmentSubmitRequest,
    AssessmentSubmitResponse,
)
from app.schemas.common import APIResponse
from app.services.assessment_service import AssessmentService
from app.services.scoring_engine import ScoringEngine, get_scoring_engine
from sqlalchemy import select

router = APIRouter(prefix="/assessment", tags=["Assessment"])


class AssessmentGenerateRequest(BaseModel):
    analysis_id: uuid.UUID


@router.post("/generate", response_model=APIResponse[AssessmentGenerateResponse], status_code=201)
async def generate_assessment(
    payload: AssessmentGenerateRequest,
    db: AsyncSession = Depends(get_db),
    assessment_service: AssessmentService = Depends(get_assessment_service_dep),
) -> APIResponse[AssessmentGenerateResponse]:
    assessment = await assessment_service.generate_assessment(payload.analysis_id)
    await db.commit()
    await db.refresh(assessment)

    questions = assessment_service.to_candidate_facing_questions(assessment)
    response = AssessmentGenerateResponse(
        assessment_id=assessment.id,
        analysis_id=payload.analysis_id,
        total_questions=len(questions),
        questions=questions,
    )
    return APIResponse(data=response, message="Assessment generated")


class AssessmentSubmitPayload(AssessmentSubmitRequest):
    analysis_id: uuid.UUID


@router.post("/submit", response_model=APIResponse[AssessmentSubmitResponse])
async def submit_assessment(
    payload: AssessmentSubmitPayload,
    db: AsyncSession = Depends(get_db),
    assessment_service: AssessmentService = Depends(get_assessment_service_dep),
    scoring_engine: ScoringEngine = Depends(get_scoring_engine),
) -> APIResponse[AssessmentSubmitResponse]:
    assessment, assessment_score, skill_wise_accuracy = await assessment_service.submit_answers(
        payload.analysis_id, payload.answers
    )

    # If the CV Fit Score already exists, compute the Final Job Fit Score now.
    result = await db.execute(select(Analysis).where(Analysis.id == payload.analysis_id))
    analysis = result.scalar_one_or_none()
    if analysis is not None and analysis.cv_fit_score is not None:
        final = scoring_engine.compute_final_job_fit_score(analysis.cv_fit_score, assessment_score)
        analysis.final_job_fit_score = final.final_job_fit_score
        analysis.final_score_breakdown = final.breakdown

    await db.commit()

    total_questions = len(assessment.questions)
    total_correct = sum(1 for q in assessment.questions if q.is_correct)

    response = AssessmentSubmitResponse(
        assessment_id=assessment.id,
        analysis_id=payload.analysis_id,
        assessment_score=assessment_score,
        total_correct=total_correct,
        total_incorrect=total_questions - total_correct,
        total_questions=total_questions,
        skill_wise_accuracy=skill_wise_accuracy,
    )
    return APIResponse(data=response, message="Assessment submitted and graded")
