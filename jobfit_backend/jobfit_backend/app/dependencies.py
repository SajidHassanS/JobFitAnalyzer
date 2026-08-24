"""
Central dependency-injection wiring.

Routers depend only on these factory functions — never construct services
directly — keeping routers thin and services easily swappable/mockable in
tests.
"""
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.assessment_service import AssessmentService
from app.services.gemini_service import GeminiService, get_gemini_service
from app.services.cv_analysis_service import CVAnalysisService
from app.services.embedding_service import EmbeddingService, get_embedding_service
from app.services.mcq_generation_service import MCQGenerationService
from app.services.question_bank_service import QuestionBankService
from app.services.report_builder_service import ReportBuilderService
from app.services.resume_parser_service import ResumeParserClient, get_resume_parser_client
from app.services.scoring_engine import ScoringEngine, get_scoring_engine


def get_cv_analysis_service_dep(
    gemini_service: GeminiService = Depends(get_gemini_service),
) -> CVAnalysisService:
    return CVAnalysisService(gemini_service)


def get_question_bank_service_dep(db: AsyncSession = Depends(get_db)) -> QuestionBankService:
    return QuestionBankService(db)


def get_mcq_generation_service_dep(
    gemini_service: GeminiService = Depends(get_gemini_service),
) -> MCQGenerationService:
    return MCQGenerationService(gemini_service)


def get_assessment_service_dep(
    db: AsyncSession = Depends(get_db),
    question_bank_service: QuestionBankService = Depends(get_question_bank_service_dep),
    mcq_generation_service: MCQGenerationService = Depends(get_mcq_generation_service_dep),
) -> AssessmentService:
    return AssessmentService(db, question_bank_service, mcq_generation_service)


def get_report_builder_service_dep(
    db: AsyncSession = Depends(get_db),
    gemini_service: GeminiService = Depends(get_gemini_service),
) -> ReportBuilderService:
    return ReportBuilderService(db, gemini_service)


__all__ = [
    "get_db",
    "get_gemini_service",
    "get_embedding_service",
    "get_resume_parser_client",
    "get_scoring_engine",
    "get_cv_analysis_service_dep",
    "get_question_bank_service_dep",
    "get_mcq_generation_service_dep",
    "get_assessment_service_dep",
    "get_report_builder_service_dep",
]
