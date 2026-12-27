
from pathlib import Path

from langchain_ollama import OllamaEmbeddings
from langchain_community.vectorstores import FAISS


PROJECT_ROOT = Path(__file__).resolve().parents[2]
VECTORSTORE_PATH = PROJECT_ROOT / "backend" / "rag" / "vectorstore"

EMBEDDING_MODEL = "nomic-embed-text"
TOP_K = 5


def test_retrieval():

    print("Loading embedding model...")

    embeddings = OllamaEmbeddings(
        model=EMBEDDING_MODEL
    )

    print("Loading FAISS database...")

    vectorstore = FAISS.load_local(
        str(VECTORSTORE_PATH),
        embeddings,
        allow_dangerous_deserialization=True
    )

    question = "What are the major video game genres and their characteristics?"

    print("\nQuestion:", question)
    print("\nSearching for relevant information...")

    results = vectorstore.similarity_search_with_score(
        question,
        k=TOP_K
    )

    print("\n========== RETRIEVAL RESULTS ==========")

    for i, (document, score) in enumerate(results, start=1):

        print(f"\nResult {i}")
        print("-" * 50)

        print("Source:", document.metadata.get("source"))
        print("Page:", document.metadata.get("page"))
        print("Similarity distance:", round(float(score), 4))

        print("\nContent:")
        print(document.page_content)

    print("\n========== TEST COMPLETED ==========")


if __name__ == "__main__":
    test_retrieval()

