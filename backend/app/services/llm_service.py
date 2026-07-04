"""
services/llm_service.py — Production AI generation service with provider fallback.

Flow:
  1. Check if Gemini circuit breaker is closed → attempt Gemini
  2. On Gemini failure (quota, timeout, error) → open breaker, attempt OpenRouter
  3. On OpenRouter failure → open breaker, raise Exception
"""
import logging
from typing import Optional, AsyncGenerator

from app.providers.llm import (
    GeminiProvider, 
    OpenRouterProvider
)
from app.core.exceptions import BadRequestException
from app.core.redis_client import redis_client

logger = logging.getLogger(__name__)


class LLMService:
    def __init__(self):
        self.gemini = GeminiProvider()
        self.openrouter = OpenRouterProvider()

    async def _handle_provider_failure(self, provider_name: str, error: Exception):
        logger.warning(f"{provider_name} failed: {error}. Falling back if possible.")

    def _prepare_messages(self, messages: list[dict], system_prompt: Optional[str]) -> list[dict]:
        if system_prompt:
            return [{"role": "system", "content": system_prompt}] + messages
        return messages

    async def generate(
        self,
        messages: list[dict],
        max_tokens: int = 1024,
        system_prompt: Optional[str] = None,
    ) -> str:
        msgs = self._prepare_messages(messages, system_prompt)

        # 1. Try Gemini
        if await self.gemini.health_check():
            try:
                return await self.gemini.generate(msgs, max_tokens=max_tokens)
            except Exception as e:
                await self._handle_provider_failure("Gemini", e)

        # 2. Try OpenRouter
        if await self.openrouter.health_check():
            try:
                return await self.openrouter.generate(msgs, max_tokens=max_tokens)
            except Exception as e:
                await self._handle_provider_failure("OpenRouter", e)

        raise BadRequestException("AI service is currently unavailable. All providers failed.")

    async def stream(
        self,
        messages: list[dict],
        max_tokens: int = 1024,
        system_prompt: Optional[str] = None,
    ) -> AsyncGenerator[str, None]:
        msgs = self._prepare_messages(messages, system_prompt)

        # 1. Try Gemini
        if await self.gemini.health_check():
            try:
                async for chunk in self.gemini.stream(msgs, max_tokens=max_tokens):
                    yield chunk
                return
            except Exception as e:
                await self._handle_provider_failure("Gemini", e)

        # 2. Try OpenRouter
        if await self.openrouter.health_check():
            try:
                async for chunk in self.openrouter.stream(msgs, max_tokens=max_tokens):
                    yield chunk
                return
            except Exception as e:
                await self._handle_provider_failure("OpenRouter", e)

        raise BadRequestException("AI streaming is currently unavailable. All providers failed.")

    async def generate_explanation(
        self, applicant_summary: str, shap_values: dict
    ) -> str:
        """Generate a credit score explanation narrative."""
        messages = [
            {
                "role": "user",
                "content": (
                    f"You are a credit analyst. Generate a concise explanation for this credit score.\n\n"
                    f"Applicant Summary:\n{applicant_summary}\n\n"
                    f"SHAP Feature Importances:\n{shap_values}\n\n"
                    f"Rules:\n"
                    f"- Only reference the data provided\n"
                    f"- Do not hallucinate financial details\n"
                    f"- Be professional and neutral\n"
                    f"- Maximum 3 paragraphs"
                ),
            }
        ]
        return await self.generate(messages, max_tokens=512)

llm_service = LLMService()
