"""
MCQ Generation service.

Called only when the Question Bank does not have enough questions for a
given matched skill. Asks Claude to generate new multiple-choice questions
for that skill/difficulty combination; results are validated then handed
back to the caller to persist via QuestionBankService.
"""
from pydantic import ValidationError

from app.exceptions import GeminiServiceError
from app.logging_config import get_logger
from app.models.assessment import Difficulty
from app.schemas.assessment import MCQGenerationBatch, MCQItem
from app.services.gemini_service import GeminiService

logger = get_logger(__name__)

_SYSTEM_PROMPT = """You are an expert technical interviewer creating multiple-choice \
assessment questions for a specific technical skill.

Return ONLY a single valid JSON object (no markdown fences, no commentary) \
with EXACTLY this shape:

{
  "questions": [
    {
      "question": string,
      "options": [string, string, string, string],
      "correct_answer_index": int (0-3),
      "explanation": string,
      "topic": string,
      "difficulty": "easy" | "medium"
    }
  ]
}

Rules:
- Generate EXACTLY the requested number of questions.
- Every question must test practical, job-relevant knowledge of the given skill.
- Exactly 4 options per question, only one correct.
- explanation must justify why the correct answer is correct.
- Do not repeat the same question twice.
- Match the requested difficulty for every question exactly.
"""


class MCQGenerationService:
    def __init__(self, gemini_service: GeminiService) -> None:
        self._gemini = gemini_service

    async def generate_questions(
        self, skill: str, difficulty: Difficulty, count: int
    ) -> list[MCQItem]:
        if count <= 0:
            return []

        user_prompt = (
            f"Skill: {skill}\n"
            f"Difficulty: {difficulty.value}\n"
            f"Number of questions to generate: {count}\n"
        )

        raw_json = await self._gemini.generate_json(_SYSTEM_PROMPT, user_prompt, max_tokens=4096)

        try:
            batch = MCQGenerationBatch.model_validate(raw_json)
        except ValidationError as exc:
            logger.error("mcq_generation_schema_validation_failed", skill=skill, errors=exc.errors())
            raise GeminiServiceError(
                "Gemini's MCQ generation response did not match the expected schema",
                details={"errors": exc.errors()},
            ) from exc

        if len(batch.questions) < count:
            logger.warning(
                "mcq_generation_returned_fewer_than_requested",
                skill=skill,
                requested=count,
                received=len(batch.questions),
            )

        return batch.questions[:count]


def get_mcq_generation_service(gemini_service: GeminiService) -> MCQGenerationService:
    return MCQGenerationService(gemini_service)
