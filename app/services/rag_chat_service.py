from app.services.llm_service import llm
from app.services.rag_service import retrieve_context


def rag_chat(question):

    context = retrieve_context(
        question
    )

    prompt = f"""
Answer only using the provided context.

Context:
{context}

Question:
{question}
"""

    response = llm.invoke(prompt)

    return {
        "question": question,
        "answer": response.content
    }