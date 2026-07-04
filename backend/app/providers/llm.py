"""
providers/llm.py — Concrete LLM provider implementations.

Strategy:
  Primary:  Gemini 1.5 Flash (via official google-generativeai SDK)
  Fallback: OpenRouter API (via HTTPX + SSE)
"""
import logging
import json
import httpx
from typing import AsyncGenerator
import google.generativeai as genai
from google.generativeai.types import RequestOptions
from httpx_sse import aconnect_sse

from app.providers import BaseLLMProvider
from app.core.config import settings

logger = logging.getLogger(__name__)



class GeminiProvider(BaseLLMProvider):
    """Google Gemini via official google-generativeai SDK."""

    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        if self.api_key:
            genai.configure(api_key=self.api_key)
        # Using Gemini 1.5 Flash as the standard fast/cheap model for these tasks
        self.model = genai.GenerativeModel('gemini-1.5-flash')

    async def health_check(self) -> bool:
        return bool(self.api_key)

    def _format_messages(self, messages: list[dict]) -> list[dict]:
        """Convert OpenAI style messages to Gemini contents format."""
        contents = []
        for msg in messages:
            # Gemini only supports 'user' and 'model' roles
            role = "model" if msg["role"] == "assistant" else "user"
            contents.append({
                "role": role,
                "parts": [msg["content"]]
            })
        return contents

    async def generate(self, messages: list[dict], max_tokens: int = 1024) -> str:
        contents = self._format_messages(messages)
        
        try:
            response = await self.model.generate_content_async(
                contents,
                generation_config=genai.types.GenerationConfig(
                    max_output_tokens=max_tokens,
                    temperature=0.3,
                ),
                request_options=RequestOptions(timeout=30.0)
            )
            
            # Log usage for cost tracking
            usage = response.usage_metadata
            if usage:
                logger.info(
                    "Gemini generation successful",
                    extra={
                        "provider": "gemini",
                        "prompt_tokens": usage.prompt_token_count,
                        "completion_tokens": usage.candidates_token_count,
                        "total_tokens": usage.total_token_count
                    }
                )
                
            return response.text
            
        except Exception as e:
            logger.error("Gemini generate error: %s", str(e))
            raise

    async def stream(self, messages: list[dict], max_tokens: int = 1024) -> AsyncGenerator[str, None]:
        contents = self._format_messages(messages)
        
        try:
            response = await self.model.generate_content_async(
                contents,
                generation_config=genai.types.GenerationConfig(
                    max_output_tokens=max_tokens,
                    temperature=0.3,
                ),
                request_options=RequestOptions(timeout=30.0),
                stream=True
            )
            
            async for chunk in response:
                if chunk.text:
                    yield chunk.text
                    
        except Exception as e:
            logger.error("Gemini stream error: %s", str(e))
            raise


class OpenRouterProvider(BaseLLMProvider):
    """OpenRouter API as fallback provider."""

    BASE_URL = "https://openrouter.ai/api/v1/chat/completions"
    DEFAULT_MODEL = "openai/gpt-4o-mini"

    def __init__(self):
        self.api_key = settings.OPENROUTER_API_KEY

    async def health_check(self) -> bool:
        return bool(self.api_key)

    async def generate(self, messages: list[dict], max_tokens: int = 1024) -> str:
        payload = {
            "model": self.DEFAULT_MODEL,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": 0.3
        }
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "https://creditsight.app",
            "X-Title": "CreditSight+",
        }

        async with httpx.AsyncClient(timeout=45.0) as client:
            try:
                resp = await client.post(self.BASE_URL, json=payload, headers=headers)
                resp.raise_for_status()
                data = resp.json()
                
                usage = data.get("usage", {})
                logger.info(
                    "OpenRouter generation successful",
                    extra={
                        "provider": "openrouter",
                        "model": self.DEFAULT_MODEL,
                        "prompt_tokens": usage.get("prompt_tokens", 0),
                        "completion_tokens": usage.get("completion_tokens", 0),
                        "total_tokens": usage.get("total_tokens", 0)
                    }
                )
                
                return data["choices"][0]["message"]["content"]
            except Exception as e:
                logger.error("OpenRouter generate error: %s", str(e))
                raise

    async def stream(self, messages: list[dict], max_tokens: int = 1024) -> AsyncGenerator[str, None]:
        payload = {
            "model": self.DEFAULT_MODEL,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": 0.3,
            "stream": True
        }
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "https://creditsight.app",
            "X-Title": "CreditSight+",
        }

        async with httpx.AsyncClient(timeout=45.0) as client:
            try:
                async with aconnect_sse(client, "POST", self.BASE_URL, json=payload, headers=headers) as event_source:
                    async for sse in event_source.aiter_sse():
                        if sse.data == "[DONE]":
                            break
                        try:
                            data = json.loads(sse.data)
                            if data["choices"][0]["delta"].get("content"):
                                yield data["choices"][0]["delta"]["content"]
                        except json.JSONDecodeError:
                            continue
            except Exception as e:
                logger.error("OpenRouter stream error: %s", str(e))
                raise
