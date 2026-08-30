import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq

load_dotenv()

class LLMClient:
    def __init__(self, model_name: str = "llama-3.3-70b-versatile", temperature: float = 0):
        api_key = os.getenv("GROQ_API_KEY")

        self.llm = ChatGroq(
            model=model_name,
            groq_api_key=api_key,
            temperature=temperature
        )

    def invoke(self, prompt: str) -> str:
        response = self.llm.invoke(prompt)
        return response.content if hasattr(response, 'content') else str(response)

llm_client = LLMClient()
