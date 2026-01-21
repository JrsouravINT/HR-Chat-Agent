import ollama
from app.utils.logger import logger

class LLMService:
    """Service for interacting with local Ollama LLM."""
    
    def __init__(self, model: str = "llama3"):
        self.model = model

    def generate_response(self, prompt: str, system_prompt: str = None) -> str:
        """
        Generate response from Ollama.
        """
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        
        try:
            logger.debug(f"Sending request to Ollama ({self.model})...")
            response = ollama.chat(model=self.model, messages=messages)
            content = response['message']['content']
            logger.debug("Received response from Ollama")
            return content
        except Exception as e:
            logger.error(f"Ollama generation failed: {e}")
            # Fallback or re-raise
            raise Exception(f"LLM generation failed: {str(e)}")

_llm_service = None

def get_llm_service() -> LLMService:
    global _llm_service
    if _llm_service is None:
        _llm_service = LLMService()
    return _llm_service
