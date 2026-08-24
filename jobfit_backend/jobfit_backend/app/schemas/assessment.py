"""Schemas for /assessment/generate and /assessment/submit."""
import uuid
from typing import List, Optional

from pydantic import BaseModel, Field

from app.models.assessment import Difficulty


class MCQItem(BaseModel):
    """A single generated or bank-sourced multiple-choice question."""

    question: str
    options: List[str] = Field(min_length=4, max_length=4)
    correct_answer_index: int = Field(ge=0, le=3)
    explanation: str
    topic: str
    difficulty: Difficulty


class MCQGenerationBatch(BaseModel):
    """Expected shape of Claude's raw MCQ-generation response."""

    questions: List[MCQItem]


class AssessmentQuestionOut(BaseModel):
    """Question as shown to the candidate — correct_answer_index is withheld."""

    id: uuid.UUID
    order_index: int
    skill: str
    difficulty: Difficulty
    question: str
    options: List[str]

    class Config:
        from_attributes = True


class AssessmentGenerateResponse(BaseModel):
    assessment_id: uuid.UUID
    analysis_id: uuid.UUID
    total_questions: int
    questions: List[AssessmentQuestionOut]


class AssessmentAnswerSubmission(BaseModel):
    question_id: uuid.UUID
    selected_answer_index: int = Field(ge=0, le=3)


class AssessmentSubmitRequest(BaseModel):
    answers: List[AssessmentAnswerSubmission]


class SkillAccuracy(BaseModel):
    skill: str
    correct: int
    total: int
    accuracy_percent: float


class AssessmentSubmitResponse(BaseModel):
    assessment_id: uuid.UUID
    analysis_id: uuid.UUID
    assessment_score: float
    total_correct: int
    total_incorrect: int
    total_questions: int
    skill_wise_accuracy: List[SkillAccuracy]
