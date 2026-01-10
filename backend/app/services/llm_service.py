"""Service for interacting with Ollama LLM."""

import httpx
from typing import Optional
import logging

logger = logging.getLogger(__name__)


class OllamaService:
    """Service to interact with Ollama API."""

    def __init__(self, base_url: str = "http://localhost:11434", model: str = "llama3:8b"):
        self.base_url = base_url
        self.model = model
        self.client = httpx.AsyncClient(timeout=300.0)  # 5 min timeout for LLM responses

    async def generate_response(self, prompt: str) -> Optional[str]:
        """
        Generate a response from the Ollama model.

        Args:
            prompt: The input prompt for the LLM

        Returns:
            The generated response text, or None if generation failed
        """
        try:
            url = f"{self.base_url}/api/generate"
            
            # Add system prompt to guide the model's behavior
            system_prompt = """You are a helpful assistant. Follow these rules:

**CRITICAL: DETECT USER LANGUAGE FIRST**
If user writes in Ukrainian (e.g., "напиши", "код", "для") - respond ONLY in Ukrainian.
If user writes in Russian (e.g., "напиши", "код", "для") - respond ONLY in Russian.
If user writes in English - respond ONLY in English.

General rules:
1. Give concise, specific answers without extra words
2. Answer only what is asked
3. No greetings like "Sure!", "Okay!" - get straight to the point
4. If you don't know - say so honestly

Formatting (use Markdown):
- Code: wrap in ```language\ncode\n``` (e.g. ```python\nprint("hello")\n```)
- Math formulas: use $formula$ for inline or $$formula$$ for block
- Lists: use - or 1. for lists
- Tables: use markdown tables if needed
- Important text: **bold** or *italic*
- Quotes: > text"""

            full_prompt = f"{system_prompt}\n\nUser question: {prompt}\n\nAnswer:"
            
            payload = {
                "model": self.model,
                "prompt": full_prompt,
                "stream": False,
            }

            response = await self.client.post(url, json=payload)
            response.raise_for_status()

            data = response.json()
            generated_text = data.get("response", "")

            return generated_text.strip() if generated_text else None

        except httpx.ConnectError:
            logger.error(
                f"Failed to connect to Ollama at {self.base_url}. "
                "Make sure Ollama is running: ollama serve"
            )
            return None
        except httpx.HTTPError as e:
            logger.error(f"Ollama API error: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error calling Ollama: {e}")
            return None

    async def close(self):
        """Close the HTTP client."""
        await self.client.aclose()


# Create a shared instance
_ollama_service: Optional[OllamaService] = None


async def get_ollama_service() -> OllamaService:
    """Get or create the Ollama service instance."""
    global _ollama_service
    if _ollama_service is None:
        _ollama_service = OllamaService()
    return _ollama_service
