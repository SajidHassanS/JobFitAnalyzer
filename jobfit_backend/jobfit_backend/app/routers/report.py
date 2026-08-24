"""Report router — GET /report/{analysis_id}."""
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_report_builder_service_dep
from app.exceptions import NotFoundError
from app.models.analysis import Analysis, AnalysisStatus
from app.models.report import Report

from app.schemas.common import APIResponse
from app.schemas.report import ReportResponse
from app.services.report_builder_service import ReportBuilderService

router = APIRouter(prefix="/report", tags=["Report"])


def _to_report_response(analysis: Analysis, report: Report) -> ReportResponse:
    return ReportResponse(
        analysis_id=analysis.id,
        candidate_summary=report.candidate_summary,
        cv_analysis_section=report.cv_analysis_section,
        assessment_analysis_section=report.assessment_analysis_section,
        score_deduction_report=report.score_deduction_report,
        resume_health=report.resume_health,
        skill_gap_analysis=report.skill_gap_analysis,
        cv_fit_score=analysis.cv_fit_score,
        assessment_score=analysis.assessment_score,
        final_job_fit_score=analysis.final_job_fit_score,
        recruiter_recommendation=report.recruiter_recommendation,
        candidate_recommendation=report.candidate_recommendation,
        learning_timeline=report.learning_timeline,
        improvement_plan_30_day=report.improvement_plan_30_day,
    )


@router.get("/{analysis_id}", response_model=APIResponse[ReportResponse])
async def get_report(
    analysis_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    report_builder: ReportBuilderService = Depends(get_report_builder_service_dep),
) -> APIResponse[ReportResponse]:
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if analysis is None:
        raise NotFoundError(f"Analysis {analysis_id} not found")

    if analysis.report is not None:
        return APIResponse(data=_to_report_response(analysis, analysis.report))

    report = await report_builder.build_report(analysis)
    analysis.status = AnalysisStatus.REPORT_READY
    await db.commit()
    await db.refresh(analysis)
    await db.refresh(report)

    return APIResponse(data=_to_report_response(analysis, report), message="Report generated")
