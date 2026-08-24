"""
Application configuration.

All runtime configuration is sourced from environment variables (loaded via
.env in local development). Nothing here should be hardcoded — this module
is the single source of truth for configurable business rules, credentials,
and infrastructure endpoints.
"""
from functools import lru_cache
from typing import List

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Strongly typed application settings."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ---------------- App ----------------
    APP_NAME: str = "JobFitAnalyzer"
    APP_ENV: str = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    # ---------------- Database ----------------
    DATABASE_URL: str
    DATABASE_URL_SYNC: str

    
# ---------------- Google Gemini ----------------
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_MAX_TOKENS: int = 4096
    GEMINI_TEMPERATURE: float = 0.2
   

    # ---------------- Embeddings ----------------
    EMBEDDING_PROVIDER: str = "gemini"
    EMBEDDING_MODEL: str = "text-embedding-004"
    EMBEDDING_DIMENSIONS: int = 768

    # ---------------- Resume Parser Lambda ----------------
    RESUME_PARSER_URL: str
    RESUME_PARSER_API_KEY: str
    RESUME_PARSER_TIMEOUT_SECONDS: int = 30

    # ---------------- Scoring Business Rules ----------------
    CV_FIT_WEIGHT: float = 0.6
    ASSESSMENT_WEIGHT: float = 0.4
    CRITICAL_REQUIREMENT_WEIGHT: int = 3
    IMPORTANT_REQUIREMENT_WEIGHT: int = 2
    OPTIONAL_REQUIREMENT_WEIGHT: int = 1

    # ---------------- Assessment Rules ----------------
    ASSESSMENT_TOTAL_QUESTIONS: int = 25
    ASSESSMENT_MEDIUM_RATIO: float = 0.7
    ASSESSMENT_EASY_RATIO: float = 0.3
    MIN_QUESTIONS_IN_BANK_PER_SKILL: int = 5

    # ---------------- Logging ----------------
    LOG_LEVEL: str = "INFO"
    LOG_JSON: bool = True

    # ---------------- CORS ----------------
    CORS_ORIGINS: str = "http://localhost:3000"

    @field_validator("CV_FIT_WEIGHT", "ASSESSMENT_WEIGHT")
    @classmethod
    def _weights_between_0_and_1(cls, v: float) -> float:
        if not 0 <= v <= 1:
            raise ValueError("Score weights must be between 0 and 1")
        return v

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Cached settings accessor — avoids re-parsing env on every call."""
    return Settings()


settings = get_settings()
