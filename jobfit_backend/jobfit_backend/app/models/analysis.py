"""
Analysis — one full evaluation run of a Candidate against a Job Description.

This is the aggregate root of the workflow: CV analysis, semantic similarity,
CV fit score, assessment, and final report all hang off an Analysis row.
"""
import enum
import uuid
from typing import List, Optional

from sqlalchemy import Enum, Float, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.base import TimestampMixin, UUIDPrimaryKeyMixin


class AnalysisStatus(str, enum.Enum):
    PENDING = "pending"
    CV_ANALYZED = "cv_analyzed"
    ASSESSMENT_GENERATED = "assessment_generated"
    ASSESSMENT_SUBMITTED = "assessment_submitted"
    REPORT_READY = "report_ready"
    FAILED = "failed"


class Analysis(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "analyses"

    candidate_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("candidates.id", ondelete="CASCADE"), nullable=False
    )
   

    job_title: Mapped[str] = mapped_column(String(255), nullable=False)
    job_description: Mapped[str] = mapped_column(Text, nullable=False)

    status: Mapped[AnalysisStatus] = mapped_column(
        Enum(AnalysisStatus, name="analysis_status",values_callable=lambda enum_class: [member.value for member in enum_class],), default=AnalysisStatus.PENDING, nullable=False
    )

    # Raw structured output from the existing Resume Parser Lambda (integration only).
    parsed_resume: Mapped[dict] = mapped_column(JSONB, nullable=False)

    # Structured, non-scored output from Claude (skills, rubric, strengths, etc).
    cv_analysis_result: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    # Backend-computed, explainable scores. Claude never sets these.
    semantic_similarity_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cv_fit_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cv_fit_breakdown: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    assessment_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    assessment_breakdown: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    final_job_fit_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    final_score_breakdown: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    candidate: Mapped["Candidate"] = relationship(back_populates="analyses", lazy="joined")

    assessment: Mapped[Optional["Assessment"]] = relationship(
        back_populates="analysis", cascade="all, delete-orphan", uselist=False, lazy="selectin"
    )
    report: Mapped[Optional["Report"]] = relationship(
        back_populates="analysis", cascade="all, delete-orphan", uselist=False, lazy="selectin"
    )

    def __repr__(self) -> str:
        return f"<Analysis {self.id} status={self.status}>"
