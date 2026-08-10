import os
import logging
from dotenv import load_dotenv
from langchain_groq import ChatGroq

load_dotenv()
logger = logging.getLogger(__name__)

class LLMClient:
    """Reusable LLM client handling ChatGroq invocation and fallback execution."""
    
    def __init__(self, model_name: str = "llama-3.3-70b-versatile", temperature: float = 0):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            logger.warning("GROQ_API_KEY is not set in environment variables.")
        
        self.llm = ChatGroq(
            model=model_name,
            groq_api_key=api_key,
            temperature=temperature
        )

    def invoke(self, prompt: str) -> str:
        """Invoke LLM with prompt string and return clean string output."""
        try:
            response = self.llm.invoke(prompt)
            return response.content if hasattr(response, 'content') else str(response)
        except Exception as e:
            logger.error(f"LLM invocation failed: {e}")
            raise e

# Shared singleton LLM instance
llm_client = LLMClient()
