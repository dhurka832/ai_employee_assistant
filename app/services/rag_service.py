import os
import logging
from typing import Dict, Any, List
from dotenv import load_dotenv

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

load_dotenv()
logger = logging.getLogger(__name__)

VECTOR_STORE_DIR = "vector_store"
DOCUMENTS_DIR = "documents"

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

def load_pdf(pdf_path: str):
    loader = PyPDFLoader(pdf_path)
    return loader.load()

def split_documents(documents):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )
    return splitter.split_documents(documents)

def initialize_vector_store():
    """Build or rebuild vector store from documents folder if needed."""
    if not os.path.exists(DOCUMENTS_DIR):
        os.makedirs(DOCUMENTS_DIR)
        return None

    all_docs = []
    for file in os.listdir(DOCUMENTS_DIR):
        if file.endswith(".pdf"):
            pdf_path = os.path.join(DOCUMENTS_DIR, file)
            try:
                all_docs.extend(load_pdf(pdf_path))
            except Exception as e:
                logger.error(f"Error loading PDF {pdf_path}: {e}")

    if not all_docs:
        return None

    chunks = split_documents(all_docs)
    vector_db = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=VECTOR_STORE_DIR
    )
    logger.info(f"Initialized vector store with {len(chunks)} chunks from {len(all_docs)} document pages.")
    return vector_db

def get_retriever(k: int = 3):
    if not os.path.exists(VECTOR_STORE_DIR) or not os.listdir(VECTOR_STORE_DIR):
        initialize_vector_store()
        
    if os.path.exists(VECTOR_STORE_DIR) and os.listdir(VECTOR_STORE_DIR):
        db = Chroma(
            persist_directory=VECTOR_STORE_DIR,
            embedding_function=embeddings
        )
        return db.as_retriever(search_kwargs={"k": k})
    return None

def retrieve_context(question: str) -> Dict[str, Any]:
    """Retrieve policy context and source metadata from vector database."""
    try:
        retriever = get_retriever()
        if not retriever:
            return {"context": "No policy documents currently indexed.", "sources": []}

        docs = retriever.invoke(question)
        if not docs:
            return {"context": "No matching policy context found.", "sources": []}

        context = "\n\n".join([doc.page_content for doc in docs])
        sources = []
        for doc in docs:
            sources.append({
                "page": doc.metadata.get("page", 1),
                "source": os.path.basename(str(doc.metadata.get("source", "Policy Document")))
            })

        return {
            "context": context,
            "sources": sources
        }
    except Exception as e:
        logger.error(f"RAG retrieval error: {e}")
        return {"context": "Error retrieving policy information.", "sources": []}