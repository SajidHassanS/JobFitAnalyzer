"""
Import every model here so that Alembic's `target_metadata` (via
app.database.Base.metadata) sees all tables during autogenerate.
"""
from app.models.analysis import Analysis, AnalysisStatus  # noqa: F401
from app.models.assessment import (  # noqa: F401
    Assessment,
    AssessmentQuestion,
    Difficulty,
    QuestionBankItem,
)
from app.models.candidate import Candidate  # noqa: F401
from app.models.report import Report  # noqa: F401

