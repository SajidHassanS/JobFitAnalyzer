"""
Question bank + per-analysis assessment models.

QuestionBankItem rows are reusable across analyses (keyed by skill +
difficulty). Assessment / AssessmentQuestion / AssessmentAnswer capture one
candidate's specific attempt, snapshotting the question content at
generation time so later edits to the bank don't retroactively change a
candidate's historical assessment.
"""
import enum
import uuid
from typing import List, Optional

from sqlalchemy import Boolean, Enum, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.base import TimestampMixin, UUIDPrimaryKeyMixin


class Difficulty(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class QuestionBankItem(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    """Reusable MCQ, tagged by skill/topic and difficulty."""

    __tablename__ = "question_bank_items"
    __table_args__ = (
        UniqueConstraint("skill", "question_text", name="uq_question_bank_skill_text"),
    )

    skill: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    difficulty: Mapped[Difficulty] = mapped_column(
        Enum(
            Difficulty,
            name="question_difficulty",
            values_callable=lambda enum_class: [member.value for member in enum_class]
        ),
        nullable=False
    )
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[List[str]] = mapped_column(ARRAY(String), nullable=False)
    correct_answer_index: Mapped[int] = mapped_column(Integer, nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)

    # Whether this was authored by Claude (vs. manually curated).
    ai_generated: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    times_used: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    def __repr__(self) -> str:
        return f"<QuestionBankItem skill={self.skill} difficulty={self.difficulty}>"


class Assessment(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "assessments"

    analysis_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("analyses.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    submitted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    analysis: Mapped["Analysis"] = relationship(back_populates="assessment")
    questions: Mapped[List["AssessmentQuestion"]] = relationship(
        back_populates="assessment", cascade="all, delete-orphan", lazy="selectin",
        order_by="AssessmentQuestion.order_index",
    )

    def __repr__(self) -> str:
        return f"<Assessment {self.id} analysis={self.analysis_id}>"


class AssessmentQuestion(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    """A snapshot of a question as presented within one assessment attempt."""

    __tablename__ = "assessment_questions"

    assessment_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("assessments.id", ondelete="CASCADE"), nullable=False
    )
    question_bank_item_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("question_bank_items.id", ondelete="SET NULL"), nullable=True
    )

    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    skill: Mapped[str] = mapped_column(String(100), nullable=False)
    difficulty: Mapped[Difficulty] = mapped_column(
        Enum(
            Difficulty,
            name="question_difficulty",
            create_type=False,
            values_callable=lambda enum_class: [member.value for member in enum_class], 
            ), 
            nullable=False
    )
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[List[str]] = mapped_column(ARRAY(String), nullable=False)
    correct_answer_index: Mapped[int] = mapped_column(Integer, nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)

    # Candidate's submitted answer (null until submission).
    selected_answer_index: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    is_correct: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)

    assessment: Mapped["Assessment"] = relationship(back_populates="questions")

    def __repr__(self) -> str:
        return f"<AssessmentQuestion {self.order_index} skill={self.skill}>"
