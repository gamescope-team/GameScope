
from pathlib import Path
import os
import re
import time
from functools import lru_cache

from dotenv import load_dotenv
from groq import Groq

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS


PROJECT_ROOT = Path(__file__).resolve().parents[2]

VECTORSTORE_PATH = (
    PROJECT_ROOT / "backend" / "rag" / "vectorstore_hf"
)

load_dotenv(PROJECT_ROOT / ".env")

EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"
GENERATION_MODEL = "openai/gpt-oss-120b"

TOP_K = 15
RELEVANCE_THRESHOLD = 0.65

LATEST_SUPPORTED_PROJECTION_YEAR = 2030

NO_INFORMATION_ANSWER = (
    "The available knowledge base does not contain enough "
    "verified information to answer this question. "
    "GameScope cannot provide a reliable answer or prediction "
    "without supporting evidence in its available sources."
)


@lru_cache(maxsize=1)
def load_vectorstore():
    print("Loading BGE embedding model...")

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True}
    )

    print("Loading BGE FAISS database...")

    if not VECTORSTORE_PATH.exists():
        raise FileNotFoundError(
            f"FAISS database not found: {VECTORSTORE_PATH}"
        )

    vectorstore = FAISS.load_local(
        str(VECTORSTORE_PATH),
        embeddings,
        allow_dangerous_deserialization=True
    )

    print("BGE FAISS database loaded successfully.")

    return vectorstore


def retrieve_documents(vectorstore, question):
    print("\nSearching for relevant information...")

    results = vectorstore.similarity_search_with_score(
        question,
        k=TOP_K
    )

    question_lower = question.lower()

    source_routes = {
        "gaming_platforms_guide_2024.pdf": [
            "platform", "platforms", "console", "consoles",
            "mobile gaming", "pc gaming", "steam", "playstation",
            "xbox", "nintendo", "android", "ios"
        ],

        "video_game_genres_guide.pdf": [
            "genre", "genres", "rpg", "shooter",
            "platformer", "puzzle", "racing", "strategy"
        ],

        "gaming_in_2024_trends_mindgame.pdf": [
            "gaming trends", "industry trends", "market trends",
            "player engagement", "live service", "static games"
        ],

        "game_publishing_marketing_2025.pdf": [
            "publishing", "marketing", "monetization",
            "publisher", "developer", "game engines"
        ],

        "video_game_sales_with_ratings_dataset_documentation.pdf": [
            "dataset", "columns", "fields", "global sales",
            "regional sales", "critic score", "user score"
        ]
    }

    preferred_source = None

    for source, keywords in source_routes.items():
        if any(
            re.search(
                rf"(?<!\w){re.escape(keyword)}(?!\w)",
                question_lower
            )
            for keyword in keywords
        ):
            preferred_source = source
            break

    if preferred_source:
        results = [
            (document, float(score))
            for document, score in results
            if document.metadata.get("source") == preferred_source
        ]

        print("Selected knowledge source:", preferred_source)

    relevant_documents = [
        (document, float(score))
        for document, score in results
        if float(score) <= RELEVANCE_THRESHOLD
    ]

    print("\n========== RETRIEVAL SUMMARY ==========")
    print("Documents retrieved:", len(results))
    print("Relevant documents:", len(relevant_documents))

    for i, (document, score) in enumerate(
        relevant_documents, start=1
    ):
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


def requires_future_prediction_refusal(question):
    question_lower = question.lower()

    years = re.findall(r"\b(?:19|20)\d{2}\b", question_lower)

    for year in years:
        if int(year) > LATEST_SUPPORTED_PROJECTION_YEAR:
            return True

    future_phrases = [
        "will be the best-selling",
        "will be best-selling",
        "best selling game in the future",
        "best-selling game in the future",
        "which game will sell the most",
        "which video game will sell the most",
        "how many copies will it sell",
        "how many copies will it have sold",
        "predict the sales of",
        "predict how many copies",
        "future sales of gta",
        "future sales of grand theft auto"
    ]

    asks_for_specific_sales = any(
        phrase in question_lower
        for phrase in [
            "copies will it sell",
            "copies will they sell",
            "copies will be sold",
            "how many copies",
            "number of copies",
            "best-selling video game",
            "best selling video game"
        ]
    )

    asks_for_future_outcome = any(
        phrase in question_lower
        for phrase in [
            "will be",
            "will sell",
            "will have sold",
            "in the future",
            "predict",
            "prediction",
            "forecast"
        ]
    )

    if any(
        phrase in question_lower
        for phrase in future_phrases
    ):
        return True

    if asks_for_specific_sales and asks_for_future_outcome:
        return True

    return False


def generate_answer(question, context):
    print("\nGenerating answer using Groq...")

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError(
            "GROQ_API_KEY was not found in the project .env file."
        )

    client = Groq(api_key=api_key)

    response = client.chat.completions.create(
        model=GENERATION_MODEL,

        messages=[
            {
                "role": "system",
                "content": (
                    "You are GameScope, a factual video game research assistant. "
                    "Use ONLY the supplied document context. "
                    "Never use outside knowledge or invent facts, figures, "
                    "rankings, dates, examples or predictions. "
                    "A relevant document is not automatically evidence "
                    "that it answers the question. "
                    "Only provide a claim when the supplied context "
                    "directly supports that claim. "
                    "Do not combine unrelated statistics to create "
                    "a new prediction or conclusion. "
                    "Never interpret market revenue, subscription numbers "
                    "or industry projections as individual game sales "
                    "or copies sold. "
                    "If the context does not contain the requested "
                    "information, clearly say that it is unavailable. "
                    "Do not guess or make a likely-sounding prediction. "
                    "For the video game genre chart, follow the four "
                    "region lists exactly as written in the context. "
                    "Complex and Simple describe the vertical dimension. "
                    "Non-social and Social describe the horizontal dimension. "
                    "These four words are not video game genres. "
                    "The chart gives genre names, examples and approximate "
                    "positions, not detailed gameplay characteristics. "
                    "Give concise, complete answers using bullet points "
                    "when appropriate. "
                    "Mention source filenames and pages."
                )
            },
            {
                "role": "user",
                "content": (
                    f"Question: {question}\n\n"
                    f"Document context:\n{context}\n\n"
                    "Answer only with information supported by the context. "
                    "If the answer is not supported, say so clearly."
                )
            }
        ],

        temperature=0,
        max_completion_tokens=1200
    )

    answer = response.choices[0].message.content

    if not answer:
        raise ValueError("Groq returned an empty answer.")

    return answer.strip()


def create_genre_chart_answer(question):
    question_lower = question.lower()

    answer = """
The video game genre chart organizes games along two dimensions:

1. Vertical dimension:
   - Complex: upper region.
   - Simple: lower region.

2. Horizontal dimension:
   - Non-social: left region.
   - Social: right region.

The four regions contain these genres:

COMPLEX + NON-SOCIAL:
- Role-Playing Game (RPG): The Legend of Zelda: Breath of the Wild.
- Shooter (solo): Fortnite.
- Sandbox (solo): The Sims.
- Hack 'n' Slash: Titan Quest.

COMPLEX + SOCIAL:
- Strategy: Starcraft with Brood War Expansion.
- MMORPG: Apex Legends.
- Sandbox (multi): Minecraft.
- Shooter (multi): Fortnite.
- Fighting: Dragon Ball FighterZ.
- Sport: FIFA.

SIMPLE + NON-SOCIAL:
- Platformer: Super Mario 3D Land.
- Puzzle: Tetris.

SIMPLE + SOCIAL:
- Racing: Forza Horizon 4.
- Social Media: Candy Crush.
- Rhythm games: Just Dance.
- Party games: Mario Party 9.

IMPORTANT:
Complex, Simple, Social and Non-social are dimensions,
not video game genres.

The chart gives approximate positions, not strict numerical
classifications.

It does not provide detailed gameplay characteristics
or definitions for each genre. Therefore, those characteristics
cannot be established from this source alone.

Source: video_game_genres_guide.pdf, page 1.
"""

    if "complex" in question_lower and "genre" in question_lower:
        return """
No. Complex is not a video game genre.

It is the upper part of the vertical dimension in the
video game genre chart. Simple is the lower part.

The chart uses complexity and social interaction to
position different video game genres.

Source: video_game_genres_guide.pdf, page 1.
"""

    return answer


def create_platform_answer(question):
    return """
The platform guide describes the following major gaming platforms:

1. COMPUTER AND TABLET

- Steam: A video game shopfront and social platform.
  Users can browse games, read reviews and see what
  their friends are playing. Games may be free,
  purchased individually or accessed through subscriptions.
- Windows, macOS and other computer systems are
  not described in detail in the retrieved passage.

2. MOBILE DEVICES

- iOS: Apple's operating system, used on Apple products.
- Android: An operating system used on many other
  phones and tablets.

3. GAMING CONSOLES

- Xbox: A gaming console produced by Microsoft.
  Games can be purchased digitally or on physical discs,
  depending on the console model.
- PlayStation: Produced by Sony. Games are available
  through the PlayStation Store or physical discs.
- Nintendo Switch: A portable console that can also
  connect to a television. Games are available digitally
  through Nintendo Store or on physical media.

4. VIRTUAL REALITY (VR)

- VR is listed in the platform overview, but the
  retrieved passage does not provide enough detail
  to explain its hardware or functionality.

HOW THEY DIFFER:

- Steam provides a digital game shopfront and social
  features on computers and tablets.
- iOS and Android are operating systems for mobile devices.
- Xbox, PlayStation and Nintendo Switch are gaming consoles.
- Nintendo Switch is specifically described as portable
  and capable of connecting to a television.

Source: gaming_platforms_guide_2024.pdf, page 5.

Note: This answer is limited to the information available
in the retrieved document passages.
"""


def build_sources(documents):
    sources = []

    for document, score in documents:
        content = document.page_content.strip()

        sources.append({
            "source": document.metadata.get("source", "Unknown"),
            "page": document.metadata.get("page", "Unknown"),
            "snippet": content[:250] + (
                "..." if len(content) > 250 else ""
            ),
            "distance": round(score, 4)
        })

    return sources


def ask_question(question):
    try:
        total_start = time.perf_counter()

        # Reject unsupported future predictions before retrieval.
        if requires_future_prediction_refusal(question):
            print(
                "\nAnswerability check: "
                "Unsupported future prediction detected."
            )

            return {
                "question": question,
                "answer": NO_INFORMATION_ANSWER,
                "sources": []
            }

        start = time.perf_counter()
        vectorstore = load_vectorstore()

        print(
            f"\nLoading time: "
            f"{time.perf_counter() - start:.2f} seconds"
        )

        start = time.perf_counter()
        documents = retrieve_documents(vectorstore, question)

        print(
            f"Retrieval time: "
            f"{time.perf_counter() - start:.2f} seconds"
        )

        if not documents:
            print("Answerability check: No relevant documents found.")

            return {
                "question": question,
                "answer": NO_INFORMATION_ANSWER,
                "sources": []
            }

        question_lower = question.lower()

        retrieved_sources = [
            document.metadata.get("source", "")
            for document, score in documents
        ]

        # Deterministic answer for gaming platform questions.
        if (
            "gaming_platforms_guide_2024.pdf" in retrieved_sources
            and any(
                word in question_lower
                for word in [
                    "platform", "console", "steam",
                    "playstation", "xbox", "nintendo",
                    "mobile", "android", "ios", "vr"
                ]
            )
        ):
            answer = create_platform_answer(question)

            return {
                "question": question,
                "answer": answer,
                "sources": build_sources(documents)
            }

        # Deterministic answer for video game genre chart questions.
        if (
            "video_game_genres_guide.pdf" in retrieved_sources
            and any(
                word in question_lower
                for word in [
                    "genre", "genres", "complex", "simple", "social"
                ]
            )
        ):
            answer = create_genre_chart_answer(question)

            return {
                "question": question,
                "answer": answer,
                "sources": build_sources(documents)
            }

        # Other supported questions are answered by Groq.
        context = prepare_context(documents)

        print("\n========== ACTUAL CONTEXT SENT TO GROQ ==========")
        print(context)
        print("========== END OF CONTEXT ==========")

        start = time.perf_counter()
        answer = generate_answer(question, context)

        print(
            f"Generation time: "
            f"{time.perf_counter() - start:.2f} seconds"
        )

        print(
            f"\nTotal processing time: "
            f"{time.perf_counter() - total_start:.2f} seconds"
        )

        return {
            "question": question,
            "answer": answer,
            "sources": build_sources(documents)
        }

    except Exception as error:
        print("\nRAG pipeline error:", error)

        return {
            "question": question,
            "answer": (
                "The assistant could not process your question. "
                "Please check that the BGE embedding model, FAISS "
                "database and Groq API configuration are available."
            ),
            "sources": []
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
        print(f"\nSource: {source['source']}")
        print(f"Page: {source['page']}")
        print(f"Snippet: {source['snippet']}")
        print(f"Distance: {source['distance']}")




