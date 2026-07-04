"""
providers/base.py — Abstract LLM Provider interface.
"""
from abc import ABC, abstractmethod
from typing import Optional


class BaseLLMProvider(ABC):
    """Abstract base for all LLM providers."""

    @abstractmethod
    async def generate(self, messages: list[dict], max_tokens: int = 1024) -> str:
        """Generate a complete text response from the given messages."""
        pass

    @abstractmethod
    async def stream(self, messages: list[dict], max_tokens: int = 1024):
        """
        Yields text chunks as they are generated.
        Returns an AsyncGenerator[str, None].
        """
        pass

    @abstractmethod
    async def health_check(self) -> bool:
        """Check if the provider is healthy/available (circuit breaker check)."""
        pass
