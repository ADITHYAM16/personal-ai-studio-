"""Model client abstraction and Google Gemini implementation using google-genai."""
from abc import ABC, abstractmethod
from google import genai
from google.genai import types
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential
from app.core.exceptions import ExternalServiceError


class BaseModelClient(ABC):
    provider_name: str
    model_name: str

    @abstractmethod
    def generate_json(self, system_instruction: str, prompt: str) -> str:
        """Generate a JSON string response from the model."""


class GeminiModelClient(BaseModelClient):
    provider_name = "gemini"

    def __init__(self, api_key: str, model_name: str = "gemini-3.5-flash-lite"):
        if not api_key:
            raise ExternalServiceError(
                "GEMINI_API_KEY is not configured in backend/.env.",
                status_code=503,
            )
        self.model_name = model_name
        self.client = genai.Client(api_key=api_key)

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=6),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )
    def _call_api(self, system_instruction: str, prompt: str) -> str:
        response = self.client.models.generate_content(
            model=self.model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
        text = getattr(response, "text", None)
        if not text:
            raise ExternalServiceError("Gemini returned an empty response.")
        return text

    def generate_json(self, system_instruction: str, prompt: str) -> str:
        try:
            return self._call_api(system_instruction, prompt)
        except ExternalServiceError:
            raise
        except Exception as exc:
            raise ExternalServiceError(f"Gemini API error: {exc}") from exc
