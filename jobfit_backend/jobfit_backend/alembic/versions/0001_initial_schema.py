"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-07-18

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    analysis_status = postgresql.ENUM(
        "pending", "cv_analyzed", "assessment_generated", "assessment_submitted",
        "report_ready", "failed", name="analysis_status", create_type=False,
    )
    question_difficulty = postgresql.ENUM("easy", "medium", "hard", name="question_difficulty", create_type=False,)

    bind = op.get_bind()
    analysis_status.create(bind, checkfirst=True)
    question_difficulty.create(bind, checkfirst=True)

    
   

    op.create_table(
        "candidates",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("full_name", sa.String(255), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("phone", sa.String(50), nullable=True),
    )
    op.create_index("ix_candidates_email", "candidates", ["email"])

    op.create_table(
        "analyses",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("candidate_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("candidates.id", ondelete="CASCADE"), nullable=False),
    
        sa.Column("job_title", sa.String(255), nullable=False),
        sa.Column("job_description", sa.Text(), nullable=False),
        sa.Column("status", analysis_status, nullable=False, server_default="pending"),
        sa.Column("parsed_resume", postgresql.JSONB(), nullable=False),
        sa.Column("cv_analysis_result", postgresql.JSONB(), nullable=True),
        sa.Column("semantic_similarity_score", sa.Float(), nullable=True),
        sa.Column("cv_fit_score", sa.Float(), nullable=True),
        sa.Column("cv_fit_breakdown", postgresql.JSONB(), nullable=True),
        sa.Column("assessment_score", sa.Float(), nullable=True),
        sa.Column("assessment_breakdown", postgresql.JSONB(), nullable=True),
        sa.Column("final_job_fit_score", sa.Float(), nullable=True),
        sa.Column("final_score_breakdown", postgresql.JSONB(), nullable=True),
    )

    op.create_table(
        "question_bank_items",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("skill", sa.String(100), nullable=False),
        sa.Column("difficulty", question_difficulty, nullable=False),
        sa.Column("question_text", sa.Text(), nullable=False),
        sa.Column("options", postgresql.ARRAY(sa.String()), nullable=False),
        sa.Column("correct_answer_index", sa.Integer(), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=False),
        sa.Column("ai_generated", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("times_used", sa.Integer(), nullable=False, server_default="0"),
        sa.UniqueConstraint("skill", "question_text", name="uq_question_bank_skill_text"),
    )
    op.create_index("ix_question_bank_items_skill", "question_bank_items", ["skill"])

    op.create_table(
        "assessments",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("analysis_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("analyses.id", ondelete="CASCADE"), nullable=False),
        sa.Column("submitted", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.UniqueConstraint("analysis_id"),
    )

    op.create_table(
        "assessment_questions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("assessment_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("assessments.id", ondelete="CASCADE"), nullable=False),
        sa.Column("question_bank_item_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("question_bank_items.id", ondelete="SET NULL"), nullable=True),
        sa.Column("order_index", sa.Integer(), nullable=False),
        sa.Column("skill", sa.String(100), nullable=False),
        sa.Column("difficulty", question_difficulty, nullable=False),
        sa.Column("question_text", sa.Text(), nullable=False),
        sa.Column("options", postgresql.ARRAY(sa.String()), nullable=False),
        sa.Column("correct_answer_index", sa.Integer(), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=False),
        sa.Column("selected_answer_index", sa.Integer(), nullable=True),
        sa.Column("is_correct", sa.Boolean(), nullable=True),
    )

    op.create_table(
        "reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("analysis_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("analyses.id", ondelete="CASCADE"), nullable=False),
        sa.Column("candidate_summary", postgresql.JSONB(), nullable=False),
        sa.Column("cv_analysis_section", postgresql.JSONB(), nullable=False),
        sa.Column("assessment_analysis_section", postgresql.JSONB(), nullable=True),
        sa.Column("score_deduction_report", postgresql.JSONB(), nullable=False),
        sa.Column("resume_health", postgresql.JSONB(), nullable=False),
        sa.Column("skill_gap_analysis", postgresql.JSONB(), nullable=False),
        sa.Column("recruiter_recommendation", sa.String(), nullable=False),
        sa.Column("candidate_recommendation", sa.String(), nullable=False),
        sa.Column("learning_timeline", postgresql.JSONB(), nullable=False),
        sa.Column("improvement_plan_30_day", postgresql.JSONB(), nullable=False),
        sa.UniqueConstraint("analysis_id"),
    )


def downgrade() -> None:
    op.drop_table("reports")
    op.drop_table("assessment_questions")
    op.drop_table("assessments")
    op.drop_table("question_bank_items")
    op.drop_table("analyses")
    op.drop_table("candidates")
   

    bind = op.get_bind()
    postgresql.ENUM(name="question_difficulty").drop(bind, checkfirst=True)
    postgresql.ENUM(name="analysis_status").drop(bind, checkfirst=True)
