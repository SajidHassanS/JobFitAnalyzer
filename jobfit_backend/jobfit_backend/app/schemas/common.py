"""Shared response envelope used by every endpoint for consistency."""
from typing import Generic, Optional, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class APIResponse(BaseModel, Generic[T]):
    """Standard success envelope: {success, data, message}."""

    success: bool = True
    message: Optional[str] = None
    data: Optional[T] = None
