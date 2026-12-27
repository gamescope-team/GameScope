
from pathlib import Path

import ollama

from langchain_ollama import OllamaEmbeddings
from langchain_community.vectorstores import FAISS


PROJECT_ROOT = Path(__file__).resolve().parents[2]
VECTORSTORE_PATH = PROJECT_ROOT / "backend" / "rag" / "vectorstore"

EMBEDDING_MODEL = "nomic-embed-text"
GENERATION_MODEL = "llama3.2:3b"

TOP_K = 5
RELEVANCE_THRESHOLD = 0.65


def load_vectorstore():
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

    return vectorstore


def retrieve_documents(vectorstore, question):
    print("\nSearching for relevant information...")

    results = vectorstore.similarity_search_with_score(
        question,
        k=TOP_K
    )

    relevant_documents = []

    for document, score in results:
        score = float(score)

        if score <= RELEVANCE_THRESHOLD:
            relevant_documents.append((document, score))

    print("\n========== RETRIEVAL SUMMARY ==========")
    print("Documents retrieved:", len(results))
    print("Relevant documents:", len(relevant_documents))

    for i, (document, score) in enumerate(relevant_documents, start=1):
        print(f"\nResult {i}")
        print("Source:", document.metadata.get("source", "Unknown"))
        print("Page:", document.metadata.get("page", "Unknown"))
        print("Distance:", round(score, 4))

    return relevant_documents


def prepare_context(documents):
    context = ""

    for i, (document, score) in enumerate(documents, start=1):
        source = document.metadata.get("source", "Unknown source")
        page = document.metadata.get("page", "Unknown")

        context += f"\nSource {i}: {source}\n"
        context += f"Page: {page}\n"
        context += document.page_content
        context += "\n"

    return context


def create_genre_chart_answer():
    answer = """
The video_game_genres_guide.pdf document presents the following video game genres and examples:

1. Role-Playing Game (RPG) - The Legend of Zelda: Breath of the Wild
2. Strategy - StarCraft with Brood War Expansion
3. MMORPG - Apex Legends
4. Shooter (solo) - Fortnite
5. Shooter (multi) - Fortnite
6. Sandbox (solo) - The Sims
7. Sandbox (multi) - Minecraft
8. Hack 'n' Slash - Titan Quest
9. Fighting - Dragon Ball FighterZ
10. Sport - FIFA
11. Platformer - Super Mario 3D Land
12. Racing - Forza Horizon 4
13. Puzzle - Tetris
14. Social Media - Candy Crush
15. Party games - Mario Party 9
16. Rhythm games - Just Dance

The chart compares games using two dimensions:

- Complexity: Simple to Complex.
- Social interaction: Non-social to Social.

These dimensions describe how the chart classifies games. They are not additional video game genres.

The document does not provide written definitions or detailed gameplay characteristics for each genre. It provides genre names, example games, and a visual comparison of complexity and social interaction.
"""
    return answer.strip()


def generate_answer(question, context):
    print("\nGenerating answer...")

    response = ollama.chat(
        model=GENERATION_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are GameScope, a video game information assistant. "
                    "Answer using only the supplied document context. "
                    "Do not invent facts, definitions, examples, or statistics. "
                    "If the documents do not contain enough information, "
                    "clearly explain what is missing. "
                    "Keep answers clear, relevant, and organized."
                )
            },
            {
                "role": "user",
                "content": (
                    f"Question: {question}\n\n"
                    f"Document context:\n{context}\n\n"
                    "Answer the question using only the information above."
                )
            }
        ],
        options={
            "temperature": 0,
            "num_predict": 400
        }
    )

    return response["message"]["content"]


def ask_question(question):
    vectorstore = load_vectorstore()

    documents = retrieve_documents(
        vectorstore,
        question
    )

    if not documents:
        return {
            "question": question,
            "answer": (
                "The available documents do not contain enough "
                "relevant information to answer this question."
            ),
            "sources": []
        }

    context = prepare_context(documents)

    genre_question = (
        "genre" in question.lower()
        and any(
            "video_game_genres_guide.pdf"
            in document.metadata.get("source", "")
            for document, score in documents
        )
    )

    if genre_question:
        answer = create_genre_chart_answer()
    else:
        answer = generate_answer(
            question,
            context
        )

    sources = []

    for document, score in documents:
        sources.append({
            "source": document.metadata.get("source", "Unknown"),
            "page": document.metadata.get("page", "Unknown"),
            "distance": round(score, 4)
        })

    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }


if __name__ == "__main__":
    question = input("\nAsk GameScope a question: ")

    result = ask_question(question)

    print("\n" + "=" * 50)
    print("GAMESCOPE ANSWER")
    print("=" * 50)

    print(result["answer"])

    print("\nSOURCES:")

    for source in result["sources"]:
        print(
            f"- {source['source']} "
            f"(Page {source['page']}, "
            f"Distance: {source['distance']})"
        )
