from pathlib import Path

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS


PROJECT_ROOT = Path(__file__).resolve().parents[2]

VECTORSTORE_PATH = (
    PROJECT_ROOT / "backend" / "rag" / "vectorstore_hf"
)

EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"
TOP_K = 5


def test_retrieval():

    print("Loading Hugging Face embedding model...")

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={
            "normalize_embeddings": True
        }
    )

    print("\nLoading HF FAISS database...")

    vectorstore = FAISS.load_local(
        str(VECTORSTORE_PATH),
        embeddings,
        allow_dangerous_deserialization=True
    )

    questions = [
        "What are the major video game genres and their characteristics?",
        "What are the main gaming platforms?",
        "What information is available in the video game sales dataset?",
        "What are the important game publishing and marketing strategies?",
        "What are the recent trends in the gaming industry?"
    ]

    for question in questions:

        print("\n" + "=" * 70)
        print("QUESTION:", question)
        print("=" * 70)

        results = vectorstore.similarity_search_with_score(
            question,
            k=TOP_K
        )

        for i, (document, score) in enumerate(results, start=1):

            print(f"\nResult {i}")
            print("-" * 50)

            print("Source:", document.metadata.get("source"))
            print("Page:", document.metadata.get("page"))
            print("FAISS distance:", round(float(score), 4))

            print("\nContent:")
            print(document.page_content[:500])

    print("\n========== HF RETRIEVAL TEST COMPLETED ==========")


if __name__ == "__main__":
    test_retrieval()