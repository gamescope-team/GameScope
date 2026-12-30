
from pathlib import Path
import re

from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document


PROJECT_ROOT = Path(__file__).resolve().parents[3]
DOCUMENTS_FOLDER = PROJECT_ROOT / "documents"


# Correct known spelling errors found during PDF text extraction.
SPELLING_CORRECTIONS = {
    "recommed": "recommend",
    "oriantate": "orientate",
    "physcial": "physical",
    "naviagte": "navigate"
}


def clean_pdf_text(text):
    for incorrect, correct in SPELLING_CORRECTIONS.items():
        text = re.sub(
            rf"\b{incorrect}\b",
            correct,
            text,
            flags=re.IGNORECASE
        )

    return text


def load_all_pdfs():
    all_documents = []

    pdf_files = sorted(DOCUMENTS_FOLDER.rglob("*.pdf"))

    if not pdf_files:
        raise FileNotFoundError(
            f"No PDF files found in {DOCUMENTS_FOLDER}"
        )

    for pdf_path in pdf_files:
        print(f"Loading: {pdf_path.name}")

        loader = PyPDFLoader(str(pdf_path))
        documents = loader.load()

        for document in documents:
            document.page_content = clean_pdf_text(
                document.page_content
            )

            document.metadata["source"] = pdf_path.name

        all_documents.extend(documents)

    # Preserve the visual meaning of the genre chart.
    chart_description = """
VIDEO GAME GENRE CHART — VERIFIED DESCRIPTION

Source: video_game_genres_guide.pdf
Page: 1

The chart organizes video game genres along two dimensions.

VERTICAL DIMENSION:
- Complex: upper part of the chart.
- Simple: lower part of the chart.

HORIZONTAL DIMENSION:
- Non-social: left part of the chart.
- Social: right part of the chart.

GENRES IN THE COMPLEX AND NON-SOCIAL REGION:
- Role-Playing Game (RPG): The Legend of Zelda: Breath of the Wild.
- Shooter (solo): Fortnite.
- Sandbox (solo): The Sims.
- Hack 'n' Slash: Titan Quest.

GENRES IN THE COMPLEX AND SOCIAL REGION:
- Strategy: Starcraft with Brood War Expansion.
- MMORPG: Apex Legends.
- Sandbox (multi): Minecraft.
- Shooter (multi): Fortnite.
- Fighting: Dragon Ball FighterZ.
- Sport: FIFA.

GENRES IN THE SIMPLE AND NON-SOCIAL REGION:
- Platformer: Super Mario 3D Land.
- Puzzle: Tetris.

GENRES IN THE SIMPLE AND SOCIAL REGION:
- Racing: Forza Horizon 4.
- Social Media: Candy Crush.
- Rhythm games: Just Dance.
- Party games: Mario Party 9.

IMPORTANT INTERPRETATION:
Complex, Simple, Social and Non-social are NOT video game genres.
They are the two dimensions used to position genres in the chart.

The chart shows approximate positions, not numerical scores
or strict boundaries.

The source provides genre names, examples and their approximate
positions. It does not provide detailed gameplay characteristics
or definitions for every genre.

Do not invent gameplay characteristics from this chart.
If asked for detailed genre characteristics, explain that
this source does not provide them.
"""

    chart_document = Document(
        page_content=chart_description,
        metadata={
            "source": "video_game_genres_guide.pdf",
            "page": 1,
            "section": "Verified genre chart description"
        }
    )

    all_documents.append(chart_document)

    return all_documents


if __name__ == "__main__":
    documents = load_all_pdfs()

    print("\nTotal pages/documents:", len(documents))
    print("\nSources:")

    for document in documents:
        print(
            document.metadata.get("source"),
            "| Page:",
            document.metadata.get("page")
        )

    print("\nVerified chart description added successfully.")
