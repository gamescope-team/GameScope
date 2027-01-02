# GameScope — Video Game Market Intelligence

GameScope is a video game market intelligence platform that combines data analysis, machine learning, interactive visualizations, and Retrieval-Augmented Generation (RAG) to explore the video game industry.

It allows users to analyze historical video game sales, explore market trends, predict global sales, and ask questions about gaming-related documents through an AI-powered chatbot.

## Live Application

- **Frontend:** https://game-scope-seven.vercel.app
- **Backend API:** https://gamescope-production-b82830a4.up.railway.app
- **API Documentation:** https://gamescope-production-b82830a4.up.railway.app/docs

## Project Objectives

- Understand and analyze historical video game sales.
- Clean and preprocess the dataset.
- Explore trends across platforms, genres, and publishers.
- Build a machine learning model to predict global sales.
- Develop a RAG-based chatbot for document-grounded answers.
- Present analytical results through an interactive dashboard.

## Main Features

### 1. Interactive Dashboard

Displays summary statistics and visualizations of video game sales.

### 2. Games Explorer

Allows users to explore game records using filters and search functionality.

### 3. Sales Prediction

Uses a Random Forest Regressor to estimate global video game sales based on selected game attributes.

### 4. AI Chatbot

Uses Retrieval-Augmented Generation to answer questions using the project's gaming documents and display retrieved sources.

## Technology Stack

| Component | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Data Analysis | Pandas, NumPy |
| Visualization | Matplotlib, Seaborn, Recharts |
| Machine Learning | Scikit-learn |
| Backend | FastAPI |
| Frontend | React, Vite |
| RAG Framework | LangChain |
| Vector Database | FAISS |
| Embeddings | Hugging Face BAAI/bge-small-en-v1.5 |
| Language Model | Groq — openai/gpt-oss-120b |
| Deployment | Railway, Vercel |
| Version Control | Git, GitHub |

## Project Structure

    GameScope/
    ├── backend/
    │   ├── models/
    │   └── rag/
    ├── data/
    ├── docs/
    │   ├── screenshots/
    │   ├── API_DOCUMENTATION.md
    │   ├── DATASET_AND_EDA.md
    │   ├── ENVIRONMENT_SETUP.md
    │   ├── FRONTEND_USER_GUIDE.md
    │   ├── INSTALLATION_AND_DEPLOYMENT.md
    │   ├── ML_METHODOLOGY_AND_RESULTS.md
    │   ├── RAG_ARCHITECTURE.md
    │   ├── SYSTEM_ARCHITECTURE.md
    │   └── TESTING_AND_VALIDATION.md
    ├── documents/
    ├── frontend/
    ├── notebooks/
    │   ├── 01_data_understanding.ipynb
    │   ├── 02_data_cleaning.ipynb
    │   ├── 03_eda.ipynb
    │   └── 04_machine_learning.ipynb
    ├── testing/
    ├── .env.example
    ├── .gitignore
    ├── Dockerfile
    ├── README.md
    └── requirements.txt

## Dataset

The project uses a video game sales dataset containing historical information about games, platforms, genres, publishers, release years, and sales.

- Original dataset: 16,719 records and 16 columns.
- Cleaned dataset: 16,717 records.
- Sales values are represented in millions of units.

## Machine Learning

A Random Forest Regressor was developed to predict `Global_Sales`.

**Input features:**
- Platform
- Genre
- Publisher
- Year of Release

**Target:** `Global_Sales`

The model was evaluated using MAE, RMSE, and R².

| Metric | Baseline | Random Forest |
|---|---:|---:|
| MAE | 0.6137 | 0.5278 |
| RMSE | 2.0325 | 1.9475 |
| R² | -0.0003 | 0.0816 |

The Random Forest improved the baseline error metrics. However, its R² indicates that considerable variation in global sales remains unexplained.

## Running Locally

### Backend Setup

1. Clone the repository.
2. Open the project directory.
3. Create and activate a Python virtual environment.
4. Install the dependencies.
5. Configure the required environment variables.
6. Start the FastAPI server.

Create a virtual environment:

    python -m venv .venv

Activate it in Windows CMD:

    .venv\Scripts\activate

Install dependencies:

    pip install -r requirements.txt

Start the backend:

    python -m uvicorn backend.main:app --reload

Backend documentation:

`http://127.0.0.1:8000/docs`

### Frontend Setup

Open a separate terminal and navigate to the frontend directory:

    cd frontend

Install dependencies:

    npm install

Create the frontend environment file using `.env.example` and configure the backend URL.

Start the frontend:

    npm run dev

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## Environment Variables

The project uses environment variables for configuration.

### Backend

    GROQ_API_KEY=your_groq_api_key_here

### Frontend

    VITE_API_BASE_URL=http://127.0.0.1:8000

Never commit actual API keys or private `.env` files to GitHub.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Railway

The frontend communicates with the deployed FastAPI backend through its configured API base URL.

## Documentation

Detailed project documentation is available in the `docs/` directory:

1. API Documentation
2. System Architecture
3. RAG Architecture
4. Environment Setup
5. ML Methodology and Results
6. Dataset and EDA
7. Frontend User Guide
8. Installation and Deployment
9. Testing and Validation

Screenshots of the application and API documentation are stored in `docs/screenshots/`.

## Limitations

- The machine learning model has limited explanatory power.
- Historical sales patterns do not guarantee future sales.
- RAG responses depend on retrieved document relevance and quality.
- The chatbot may occasionally retrieve duplicate or less relevant sources.

## Project Team

Developed collaboratively as a two-member university semester project.

## Project Status

The four data science notebooks, backend, frontend, machine learning prediction feature, RAG chatbot, deployment, and Phase 12 documentation have been completed.