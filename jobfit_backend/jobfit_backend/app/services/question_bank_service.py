"""
Question Bank service — the persistence layer for reusable MCQs.

Responsible only for querying/inserting QuestionBankItem rows. Whether to
call Claude for new questions is decided by the Assessment service, which
uses `has_enough_questions` / `get_questions` from here first.
"""
from typing import List

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.assessment import Difficulty, QuestionBankItem
from app.schemas.assessment import MCQItem


class QuestionBankService:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def count_available(self, skill: str, difficulty: Difficulty) -> int:
        stmt = select(func.count(QuestionBankItem.id)).where(
            QuestionBankItem.skill == skill, QuestionBankItem.difficulty == difficulty
        )
        result = await self._db.execute(stmt)
        return result.scalar_one()

    async def get_questions(
        self, skill: str, difficulty: Difficulty, limit: int
    ) -> List[QuestionBankItem]:
        """Returns up to `limit` least-recently-used questions for a skill/difficulty,
        so the bank rotates rather than always serving the same items."""
        stmt = (
            select(QuestionBankItem)
            .where(QuestionBankItem.skill == skill, QuestionBankItem.difficulty == difficulty)
            .order_by(QuestionBankItem.times_used.asc(), func.random())
            .limit(limit)
        )
        result = await self._db.execute(stmt)
        items = list(result.scalars().all())
        for item in items:
            item.times_used += 1
        await self._db.flush()
        return items

    async def save_generated_questions(
        self, skill: str, items: List[MCQItem]
    ) -> List[QuestionBankItem]:
        """Persists Claude-generated MCQs into the reusable bank."""
        rows = [
            QuestionBankItem(
                skill=skill,
                difficulty=item.difficulty,
                question_text=item.question,
                options=item.options,
                correct_answer_index=item.correct_answer_index,
                explanation=item.explanation,
                ai_generated=True,
                times_used=1,
            )
            for item in items
        ]
        self._db.add_all(rows)
        await self._db.flush()
        return rows


def get_question_bank_service(db: AsyncSession) -> QuestionBankService:
    return QuestionBankService(db)
