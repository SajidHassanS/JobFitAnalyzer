"""
Application-wide exception hierarchy and centralized FastAPI exception
handlers. Every service raises one of these instead of raw HTTPException,
keeping business logic free of HTTP concerns. Routers/handlers translate
these into consistent JSON error responses.
"""
from typing import Any, Optional

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.logging_config import get_logger

logger = get_logger(__name__)


class AppError(Exception):
    """Base class for all application-raised errors."""

    status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR
    error_code: str = "internal_error"

    def __init__(self, message: str, details: Optional[Any] = None):
        self.message = message
        self.details = details
        super().__init__(message)


class NotFoundError(AppError):
    status_code = status.HTTP_404_NOT_FOUND
    error_code = "not_found"


class ValidationFailedError(AppError):
    status_code = 422
    error_code = "validation_failed"


class UnauthorizedError(AppError):
    status_code = status.HTTP_401_UNAUTHORIZED
    error_code = "unauthorized"


class ForbiddenError(AppError):
    status_code = status.HTTP_403_FORBIDDEN
    error_code = "forbidden"


class ConflictError(AppError):
    status_code = status.HTTP_409_CONFLICT
    error_code = "conflict"


class ExternalServiceError(AppError):
    """Raised when an upstream dependency (Resume Parser, Claude, embeddings) fails."""

    status_code = status.HTTP_502_BAD_GATEWAY
    error_code = "external_service_error"


class ResumeParserError(ExternalServiceError):
    error_code = "resume_parser_error"


class GeminiServiceError(ExternalServiceError):
    error_code = "gemini_service_error"


class EmbeddingServiceError(ExternalServiceError):
    error_code = "embedding_service_error"


class InsufficientQuestionBankError(AppError):
    status_code = 422
    error_code = "insufficient_question_bank"


def _error_body(error_code: str, message: str, details: Any = None) -> dict:
    return {
        "success": False,
        "error": {
            "code": error_code,
            "message": message,
            "details": details,
        },
    }


def register_exception_handlers(app: FastAPI) -> None:
    """Attach all global exception handlers to the FastAPI app instance."""

    @app.exception_handler(AppError)
    async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
        logger.warning(
            "app_error",
            path=request.url.path,
            error_code=exc.error_code,
            message=exc.message,
        )
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_body(exc.error_code, exc.message, exc.details),
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        logger.warning("request_validation_error", path=request.url.path, errors=exc.errors())
        return JSONResponse(
            status_code=422,
            content=_error_body("request_validation_error", "Invalid request payload", exc.errors()),
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        logger.error("unhandled_exception", path=request.url.path, exc_info=exc)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=_error_body("internal_error", "An unexpected error occurred"),
        )
