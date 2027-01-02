
import csv
import re
from pathlib import Path
from functools import lru_cache
from math import ceil

import joblib
import pandas as pd

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from backend.rag.rag_pipeline import ask_question


app = FastAPI(
    title="GameScope API",
    description="Backend API for the GameScope video game market intelligence project.",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://game-scope-seven.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "cleaned_data.csv"

MODEL_FILE = (
    Path(__file__).resolve().parent
    / "models"
    / "global_sales_pipeline.joblib"
)


# =========================
# REQUEST MODELS
# =========================

class ChatRequest(BaseModel):
    question: str


class PredictionRequest(BaseModel):
    platform: str
    genre: str
    publisher: str
    year: int = Field(ge=1970, le=2030)


# =========================
# HELPER FUNCTIONS
# =========================

def to_number(value):
    try:
        if value is None or str(value).strip() == "":
            return None
        return float(value)
    except (ValueError, TypeError):
        return None


def to_integer(value):
    number = to_number(value)
    if number is None:
        return None
    if number.is_integer():
        return int(number)
    return number


# =========================
# DATASET LOADING
# =========================

@lru_cache(maxsize=1)
def load_games():
    if not DATA_FILE.exists():
        raise HTTPException(
            status_code=500,
            detail="The cleaned game dataset could not be found."
        )

    games = []

    numeric_fields = [
        "NA_Sales",
        "EU_Sales",
        "JP_Sales",
        "Other_Sales",
        "Global_Sales",
        "Critic_Score",
        "Critic_Count",
        "User_Score",
        "User_Count"
    ]

    with open(DATA_FILE, "r", encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)

        for row in reader:
            game = dict(row)

            for field in numeric_fields:
                game[field] = to_number(game.get(field))

            game["Year_of_Release"] = to_integer(
                game.get("Year_of_Release")
            )

            games.append(game)

    return games


# =========================
# FILTER FUNCTIONS
# =========================

def apply_filters(
    games,
    genre=None,
    platform=None,
    year=None,
    publisher=None,
    search=None
):
    filtered = games

    if genre:
        filtered = [
            game for game in filtered
            if (game.get("Genre") or "").casefold() == genre.casefold()
        ]

    if platform:
        filtered = [
            game for game in filtered
            if (game.get("Platform") or "").casefold() == platform.casefold()
        ]

    if year:
        filtered = [
            game for game in filtered
            if str(game.get("Year_of_Release") or "") == str(year).strip()
        ]

    if publisher:
        filtered = [
            game for game in filtered
            if (game.get("Publisher") or "").casefold() == publisher.casefold()
        ]

    if search:
        search_text = search.strip().casefold()

        filtered = [
            game for game in filtered
            if search_text in (game.get("Name") or "").casefold()
            or search_text in (game.get("Publisher") or "").casefold()
            or search_text in (game.get("Developer") or "").casefold()
        ]

    return filtered


def calculate_sales(games, field):
    totals = {}

    for game in games:
        name = (game.get(field) or "").strip()
        sales = game.get("Global_Sales")

        if name and sales is not None:
            totals[name] = totals.get(name, 0) + sales

    return [
        {"name": name, "sales": round(sales, 2)}
        for name, sales in sorted(
            totals.items(),
            key=lambda item: item[1],
            reverse=True
        )
    ]


# =========================
# DATASET CHATBOT HELPERS
# =========================

def get_dataset_sales_answer(question):
    question_lower = question.casefold()

    # Identify which dataset column the user is asking about.
    dimensions = {
        "genre": "Genre",
        "genres": "Genre",
        "platform": "Platform",
        "platforms": "Platform",
        "publisher": "Publisher",
        "publishers": "Publisher"
    }

    field = None

    for keyword, column in dimensions.items():
        if re.search(r"\b" + keyword + r"\b", question_lower):
            field = column
            break

    # Only handle questions specifically about sales.
    sales_keywords = ["sales", "global_sales", "global sales"]

    if not field or not any(
        keyword in question_lower for keyword in sales_keywords
    ):
        return None

    results = calculate_sales(load_games(), field)

    if not results:
        return {
            "question": question,
            "answer": "No sales information was found for this category in the GameScope dataset.",
            "sources": [{
                "source": "GameScope cleaned dataset",
                "page": "N/A",
                "snippet": "No matching sales records were found."
            }]
        }

    # Identify whether the user wants the highest or lowest result.
    lowest_keywords = [
        "lowest", "least", "smallest", "worst-selling",
        "worst selling", "minimum", "minimum sales"
    ]

    highest_keywords = [
        "highest", "most", "largest", "best-selling",
        "best selling", "maximum", "maximum sales"
    ]

    is_lowest = any(
        keyword in question_lower for keyword in lowest_keywords
    )

    is_highest = any(
        keyword in question_lower for keyword in highest_keywords
    )

    if is_lowest:
        selected = results[-1]

        answer = (
            f"The {selected['name']} {field.lower()} has the lowest "
            f"total global sales in the GameScope dataset, at "
            f"{selected['sales']:,.2f} million units."
        )

    elif is_highest:
        selected = results[0]

        answer = (
            f"The {selected['name']} {field.lower()} has the highest "
            f"total global sales in the GameScope dataset, at "
            f"{selected['sales']:,.2f} million units."
        )

    else:
        top_results = results[:5]

        answer_lines = [
            f"{index}. {item['name']}: {item['sales']:,.2f} million units"
            for index, item in enumerate(top_results, start=1)
        ]

        answer = (
            f"Here are the top {len(top_results)} "
            f"{field.lower()} categories by total global sales "
            f"in the GameScope dataset:\n"
            + "\n".join(answer_lines)
        )

    return {
        "question": question,
        "answer": answer,
        "sources": [{
            "source": "GameScope cleaned dataset (data/cleaned_data.csv)",
            "page": "N/A",
            "snippet": (
                f"Global_Sales values were summed and grouped by {field}, "
                "then ranked by total sales."
            )
        }]
    }


# =========================
# GENERAL ENDPOINTS
# =========================

@app.get("/")
def home():
    return {"message": "Welcome to GameScope API"}


@app.get("/health")
def health_check():
    return {"status": "running"}


# =========================
# DASHBOARD ANALYTICS
# =========================

@app.get("/analytics/summary")
def analytics_summary():
    games = load_games()

    return {
        "total_games": len(games),
        "global_sales": round(
            sum(game.get("Global_Sales") or 0 for game in games), 2
        ),
        "total_platforms": len({
            game["Platform"] for game in games if game.get("Platform")
        }),
        "total_genres": len({
            game["Genre"] for game in games if game.get("Genre")
        }),
        "total_publishers": len({
            game["Publisher"] for game in games if game.get("Publisher")
        })
    }


@app.get("/filters/options")
def get_filter_options():
    games = load_games()

    return {
        "genres": sorted({
            game["Genre"]
            for game in games
            if game.get("Genre")
        }),
        "platforms": sorted({
            game["Platform"]
            for game in games
            if game.get("Platform")
        }),
        "publishers": sorted({
            game["Publisher"]
            for game in games
            if game.get("Publisher")
        }),
        "years": sorted({
            str(game["Year_of_Release"])
            for game in games
            if game.get("Year_of_Release") is not None
        }, reverse=True)
    }


@app.get("/analytics/charts")
def analytics_charts(
    genre: str = None,
    platform: str = None,
    year: str = None,
    publisher: str = None,
    search: str = None
):
    games = load_games()

    filtered_games = apply_filters(
        games,
        genre,
        platform,
        year,
        publisher,
        search
    )

    return {
        "genre_sales": calculate_sales(filtered_games, "Genre"),
        "platform_sales": calculate_sales(filtered_games, "Platform")
    }


@app.get("/games")
def get_games(
    genre: str = None,
    platform: str = None,
    year: str = None,
    publisher: str = None,
    search: str = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100)
):
    games = load_games()

    filtered_games = apply_filters(
        games,
        genre,
        platform,
        year,
        publisher,
        search
    )

    total = len(filtered_games)
    total_pages = ceil(total / limit) if total else 0

    start = (page - 1) * limit
    end = start + limit

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages,
        "games": filtered_games[start:end]
    }


# =========================
# CHATBOT / RAG ENDPOINT
# =========================

@app.post("/chat")
def chat(request: ChatRequest):

    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    # First check whether this is a dataset-based sales question.
    dataset_answer = get_dataset_sales_answer(question)

    if dataset_answer is not None:
        return dataset_answer

    # If it is not a dataset sales question, use the existing RAG pipeline.
    result = ask_question(question)

    return result


# =========================
# MACHINE LEARNING PREDICTION
# =========================

@lru_cache(maxsize=1)
def load_prediction_pipeline():

    if not MODEL_FILE.exists():
        raise FileNotFoundError(
            f"Prediction model not found at: {MODEL_FILE}"
        )

    return joblib.load(MODEL_FILE)


@app.post("/predict")
def predict_sales(request: PredictionRequest):

    try:
        pipeline = load_prediction_pipeline()

        input_data = pd.DataFrame([{
            "Platform": request.platform,
            "Genre": request.genre,
            "Publisher": request.publisher,
            "Year_of_Release": request.year
        }])

        prediction = pipeline.predict(input_data)[0]

        return {
            "predicted_global_sales": round(float(prediction), 3),
            "unit": "million units"
        }

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )
