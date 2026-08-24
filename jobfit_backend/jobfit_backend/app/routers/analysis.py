"""
Analysis router.

POST /analysis is the entry point of the whole workflow:
  1. Call the Resume Parser Lambda (integration only).
  2. Call Claude for structured, unscored CV analysis.
  3. Generate embeddings for resume/JD and compute semantic similarity.
  4. Run the Scoring Engine to compute the CV Fit Score.
  5. Persist Candidate + Analysis and return the result.

Routers stay thin: all business logic lives in the services.
"""
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


from app.database import get_db
from app.dependencies import get_cv_analysis_service_dep
from app.exceptions import NotFoundError
from app.models.analysis import Analysis, AnalysisStatus
from app.models.candidate import Candidate
from app.schemas.analysis import AnalysisCreateRequest, AnalysisResponse
from app.schemas.common import APIResponse
from app.services.cv_analysis_service import CVAnalysisService
from app.services.embedding_service import EmbeddingService, get_embedding_service
from app.services.resume_parser_service import ResumeParserClient, get_resume_parser_client
from app.services.scoring_engine import ScoringEngine, get_scoring_engine

router = APIRouter(prefix="/analysis", tags=["Analysis"])


def _resume_as_text(parsed_resume) -> str:
    """Flattens the parsed resume into plain text for embedding purposes."""
    parts: list[str] = []
    if parsed_resume.raw_text:
        return parsed_resume.raw_text

    parts.append(" ".join(parsed_resume.skills))
    for exp in parsed_resume.work_experience:
        parts.append(f"{exp.title} at {exp.company}. {exp.description or ''}")
        parts.extend(exp.responsibilities)
    for proj in parsed_resume.projects:
        parts.append(f"{proj.name}: {proj.description or ''} ({', '.join(proj.technologies)})")
    for edu in parsed_resume.education:
        parts.append(f"{edu.degree} in {edu.field_of_study or ''} from {edu.institution}")
    return "\n".join(p for p in parts if p)


@router.post("", response_model=APIResponse[AnalysisResponse], status_code=201)
async def create_analysis(
    payload: AnalysisCreateRequest,
    db: AsyncSession = Depends(get_db),
    resume_parser: ResumeParserClient = Depends(get_resume_parser_client),
    cv_analysis_service: CVAnalysisService = Depends(get_cv_analysis_service_dep),
    embedding_service: EmbeddingService = Depends(get_embedding_service),
    scoring_engine: ScoringEngine = Depends(get_scoring_engine),
) -> APIResponse[AnalysisResponse]:
    # 1. Resume Parser Lambda integration.
    parsed_resume = await resume_parser.parse_resume(payload.resume_file_url)

    candidate = Candidate(
        full_name=parsed_resume.personal_information.full_name,
        email=parsed_resume.personal_information.email or "unknown@unknown.com",
        phone=parsed_resume.personal_information.phone,
    )
    db.add(candidate)
    await db.flush()

    analysis = Analysis(
        candidate_id=candidate.id,
        job_title=payload.job_title,
        job_description=payload.job_description,
        parsed_resume=parsed_resume.model_dump(mode="json"),
        status=AnalysisStatus.PENDING,
    )
    db.add(analysis)
    await db.flush()

    # 2. Claude: structured, unscored CV analysis.
    cv_analysis_result = await cv_analysis_service.analyze(parsed_resume, payload.job_description)

    # 3. Embeddings: semantic similarity (never asked of Claude).
    resume_text = _resume_as_text(parsed_resume)
    semantic_similarity_score = await embedding_service.compute_semantic_similarity(
        resume_text, payload.job_description
    )

    # 4. Scoring Engine: deterministic CV Fit Score.
    cv_fit_result = scoring_engine.compute_cv_fit_score(cv_analysis_result, semantic_similarity_score)

    analysis.cv_analysis_result = cv_analysis_result.model_dump(mode="json")
    analysis.semantic_similarity_score = semantic_similarity_score
    analysis.cv_fit_score = cv_fit_result.cv_fit_score
    analysis.cv_fit_breakdown = cv_fit_result.breakdown
    analysis.status = AnalysisStatus.CV_ANALYZED

    await db.commit()
    await db.refresh(analysis)

    response = AnalysisResponse(
        id=analysis.id,
        status=analysis.status,
        job_title=analysis.job_title,
        candidate_name=candidate.full_name,
        cv_analysis_result=cv_analysis_result,
        semantic_similarity_score=semantic_similarity_score,
        cv_fit_score=analysis.cv_fit_score,
        cv_fit_breakdown=cv_fit_result.breakdown,
    )
    return APIResponse(data=response, message="CV analysis completed")


@router.get("/{analysis_id}", response_model=APIResponse[AnalysisResponse])
async def get_analysis(
    analysis_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> APIResponse[AnalysisResponse]:
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if analysis is None:
        raise NotFoundError(f"Analysis {analysis_id} not found")

    response = AnalysisResponse(
        id=analysis.id,
        status=analysis.status,
        job_title=analysis.job_title,
        candidate_name=analysis.candidate.full_name,
        cv_analysis_result=analysis.cv_analysis_result,
        semantic_similarity_score=analysis.semantic_similarity_score,
        cv_fit_score=analysis.cv_fit_score,
        cv_fit_breakdown=analysis.cv_fit_breakdown,
    )
    return APIResponse(data=response)
