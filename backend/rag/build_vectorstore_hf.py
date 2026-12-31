from pathlib import Path

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

from backend.rag.loaders.load_documents import load_all_pdfs
from backend.rag.loaders.split_documents import split_documents


PROJECT_ROOT = Path(__file__).resolve().parents[2]

VECTORSTORE_PATH = (
    PROJECT_ROOT / "backend" / "rag" / "vectorstore_hf"
)

EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"


def build_vectorstore():
    print("Loading PDFs...")
    documents = load_all_pdfs()

    print("\nSplitting documents...")
    chunks = split_documents(documents)

    if not chunks:
        raise ValueError("No useful document chunks were generated.")

    print(f"\nTotal chunks: {len(chunks)}")

    print("\nLoading Hugging Face embedding model...")

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={
            "normalize_embeddings": True
        }
    )

    print("\nCreating FAISS vector database...")

    vectorstore = FAISS.from_documents(
        documents=chunks,
        embedding=embeddings
    )

    VECTORSTORE_PATH.mkdir(
        parents=True,
        exist_ok=True
    )

    print("\nSaving FAISS database...")

    vectorstore.save_local(
        str(VECTORSTORE_PATH)
    )

    print("\nHugging Face knowledge base created successfully!")
    print(f"Saved at: {VECTORSTORE_PATH}")
    print(f"Total indexed chunks: {vectorstore.index.ntotal}")


if __name__ == "__main__":
    build_vectorstore()