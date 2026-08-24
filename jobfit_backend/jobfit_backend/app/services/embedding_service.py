"""
Embedding service.

Generates vector embeddings for resume text and job description using
Google Gemini Embeddings, then computes cosine similarity.
"""

import numpy as np
from google import genai
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import settings
from app.exceptions import EmbeddingServiceError
from app.logging_config import get_logger

logger = get_logger(__name__)


class EmbeddingService:
    """Generate embeddings using Gemini and compute cosine similarity."""

    def __init__(self) -> None:
        self._client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

        # Gemini embedding model
        self._model = settings.EMBEDDING_MODEL

    @retry(
        reraise=True,
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=8),
    )
    async def _call_provider(self, texts: list[str]) -> list[list[float]]:
        embeddings = []

        try:
            for text in texts:
                response = self._client.models.embed_content(
                    model=self._model,
                    contents=text,
                )

                embeddings.append(response.embeddings[0].values)

            return embeddings

        except Exception as exc:
            logger.error(
                "embedding_error",
                error=str(exc),
            )

            raise EmbeddingServiceError(
                f"Gemini embedding request failed: {exc}"
            ) from exc

    @staticmethod
    def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
        a = np.array(vec_a, dtype=np.float32)
        b = np.array(vec_b, dtype=np.float32)

        denom = np.linalg.norm(a) * np.linalg.norm(b)

        if denom == 0:
            return 0.0

        similarity = float(np.dot(a, b) / denom)

        return max(0.0, min(1.0, similarity))

    async def compute_semantic_similarity(
        self,
        resume_text: str,
        job_description: str,
    ) -> float:

        embeddings = await self._call_provider(
            [resume_text, job_description]
        )

        if len(embeddings) != 2:
            raise EmbeddingServiceError(
                "Embedding provider returned an unexpected number of vectors"
            )

        resume_vec, jd_vec = embeddings

        score = self._cosine_similarity(
            resume_vec,
            jd_vec,
        )

        logger.info(
            "semantic_similarity_computed",
            score=score,
        )

        return score


def get_embedding_service() -> EmbeddingService:
    return EmbeddingService()