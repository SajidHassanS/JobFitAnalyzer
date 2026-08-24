"""Final assembled report for an Analysis."""
import uuid
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.base import TimestampMixin, UUIDPrimaryKeyMixin


class Report(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "reports"

    analysis_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("analyses.id", ondelete="CASCADE"), unique=True, nullable=False
    )

    candidate_summary: Mapped[dict] = mapped_column(JSONB, nullable=False)
    cv_analysis_section: Mapped[dict] = mapped_column(JSONB, nullable=False)
    assessment_analysis_section: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)
    score_deduction_report: Mapped[dict] = mapped_column(JSONB, nullable=False)
    resume_health: Mapped[dict] = mapped_column(JSONB, nullable=False)
    skill_gap_analysis: Mapped[dict] = mapped_column(JSONB, nullable=False)

    # Claude-generated narrative sections only — never scores.
    recruiter_recommendation: Mapped[str] = mapped_column(nullable=False)
    candidate_recommendation: Mapped[str] = mapped_column(nullable=False)
    learning_timeline: Mapped[dict] = mapped_column(JSONB, nullable=False)
    improvement_plan_30_day: Mapped[dict] = mapped_column(JSONB, nullable=False)

    analysis: Mapped["Analysis"] = relationship(back_populates="report")

    def __repr__(self) -> str:
        return f"<Report analysis={self.analysis_id}>"
