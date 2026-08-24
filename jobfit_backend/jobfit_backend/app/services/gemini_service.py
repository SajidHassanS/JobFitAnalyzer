"""
Google Gemini service.

This is the ONLY module that communicates with Gemini directly.
All higher-level services use generate_json() or generate_text().
"""

import json
import re
from typing import Any, Optional

from google import genai
from google.genai import types
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import settings
from app.exceptions import GeminiServiceError
from app.logging_config import get_logger

logger = get_logger(__name__)

_JSON_FENCE_RE = re.compile(r"```(?:json)?\s*(.*?)\s*```", re.DOTALL)


class GeminiService:
    """Wrapper around the Google Gemini API for structured JSON and free-text generation."""

    def __init__(self) -> None:
        self._client = genai.Client(api_key=settings.GEMINI_API_KEY)

        self._model = settings.GEMINI_MODEL
        self._max_tokens = settings.GEMINI_MAX_TOKENS
        self._temperature = settings.GEMINI_TEMPERATURE

    @retry(
        reraise=True,
        stop=stop_after_attempt(1),
        wait=wait_exponential(multiplier=1, min=2, max=10),
    )
    async def _call(
        self,
        system_prompt: str,
        user_prompt: str,
        max_tokens: Optional[int] = None,
    ) -> str:
        """
        Calls Gemini and returns the generated text.
        """

        prompt = f"""{system_prompt}

{user_prompt}
"""

        try:
            response = self._client.models.generate_content(
                model=self._model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=self._temperature,
                    max_output_tokens=max_tokens or self._max_tokens,
                    response_mime_type="application/json",
                ),
            )

            if not response.text:
                raise GeminiServiceError("Gemini returned an empty response.")

            return response.text

        except Exception as exc:
            logger.error("gemini_api_error", error=str(exc))
            raise GeminiServiceError(
                f"Gemini API request failed: {exc}"
            ) from exc

    @staticmethod
    def _extract_json(raw_text: str) -> Any:
        """
        Extract JSON from Gemini's response, tolerating markdown code fences.
        """

        candidate = raw_text.strip()

        fence_match = _JSON_FENCE_RE.search(candidate)
        if fence_match:
            candidate = fence_match.group(1).strip()

        try:
            return json.loads(candidate)

        except json.JSONDecodeError as exc:
            logger.error(
                "gemini_json_parse_error",
                raw_text=raw_text[:2000],
            )

            raise GeminiServiceError(
                "Gemini did not return valid JSON",
                details={"raw_text": raw_text[:2000]},
            ) from exc

    async def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        max_tokens: Optional[int] = None,
    ) -> Any:
        """
        Calls Gemini and parses a strict JSON response.
        """

        raw_text = await self._call(
            system_prompt,
            user_prompt,
            max_tokens,
        )

        return self._extract_json(raw_text)

    async def generate_text(
        self,
        system_prompt: str,
        user_prompt: str,
        max_tokens: Optional[int] = None,
    ) -> str:
        """
        Calls Gemini for free-form text generation.
        """

        return await self._call(
            system_prompt,
            user_prompt,
            max_tokens,
        )


def get_gemini_service() -> GeminiService:
    """FastAPI dependency factory."""
    return GeminiService()