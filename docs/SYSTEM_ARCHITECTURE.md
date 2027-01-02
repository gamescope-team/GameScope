# GameScope System Architecture

## 1. System Overview

GameScope is a web-based video game market intelligence application. It combines data analytics, machine learning, and Retrieval-Augmented Generation (RAG) to provide users with insights about video game sales.

The system consists of three main components:

1. React frontend.
2. FastAPI backend.
3. Data processing, machine learning, and RAG components.

## 2. High-Level Architecture

```text
                 USER
                   |
                   v
          REACT FRONTEND
            (Vercel)
                   |
          HTTP API Requests
                   |
                   v
          FASTAPI BACKEND
             (Railway)
                   |
       +-----------+-----------+
       |           |           |
       v           v           v
   ANALYTICS   ML PREDICTION   RAG CHATBOT
       |           |           |
       v           v           v
  Cleaned CSV   Trained RF   PDF Knowledge
                 Pipeline       Base
                                |
                                v
                         Hugging Face
                           Embeddings
                                |
                                v
                           FAISS Index
                                |
                                v
                           Groq LLM
```

## 3. Frontend Layer

The frontend is developed using React and Vite.

It provides the user interface for interacting with GameScope.

Main application features include:

- Dashboard and sales analytics.
- Game records and filtering.
- Machine learning-based sales prediction.
- RAG-powered chatbot.
- About page.

The frontend communicates with the backend through HTTP requests using the API configuration in `frontend/src/api.js`.

**Deployment:** Vercel.

## 4. Backend Layer

The backend is developed using FastAPI.

The main application entry point is:

`backend/main.py`

It provides API endpoints for:

- Backend health checks.
- Dataset summary statistics.
- Filter options.
- Sales chart information.
- Game record retrieval.
- Chatbot questions.
- Global sales predictions.

**Deployment:** Railway.

## 5. Data and Machine Learning Layer

The cleaned dataset is stored in:

`data/cleaned_data.csv`

The trained machine learning pipeline is stored in:

`backend/models/global_sales_pipeline.joblib`

The backend loads the trained pipeline to generate global sales predictions using the supplied game attributes.

## 6. RAG Layer

The RAG implementation is located in:

`backend/rag/`

It includes:

- PDF document loading.
- Text splitting.
- Hugging Face embedding generation.
- FAISS vector retrieval.
- Groq-based answer generation.

The active Hugging Face vector database is stored in:

`backend/rag/vectorstore_hf/`

The PDF knowledge base is stored in the root `documents/` directory.

## 7. Project Structure

```text
GameScope/
│
├── backend/
│   ├── api/
│   ├── models/
│   │   └── global_sales_pipeline.joblib
│   ├── rag/
│   │   ├── loaders/
│   │   │   ├── load_documents.py
│   │   │   └── split_documents.py
│   │   ├── vectorstore/
│   │   ├── vectorstore_hf/
│   │   ├── build_vectorstore.py
│   │   ├── build_vectorstore_hf.py
│   │   ├── rag_pipeline.py
│   │   ├── test_retrieval.py
│   │   └── test_retrieval_hf.py
│   ├── main.py
│   └── requirements.txt
│
├── data/
│   ├── Video_Games_Sales_as_at_22_Dec_2016.csv
│   └── cleaned_data.csv
│
├── documents/
│   ├── dataset_documentation/
│   ├── industry_reports/
│   └── platform_genre_explainers/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── notebooks/
│   ├── 01_data_understanding.ipynb
│   ├── 02_data_cleaning.ipynb
│   ├── 03_eda.ipynb
│   └── 04_machine_learning.ipynb
│
├── testing/
│   ├── phase10_member1_test_report.csv
│   └── phase10_member2_test_report.csv
│
├── docs/
├── Dockerfile
├── requirements.txt
├── README.md
├── .gitignore
└── .dockerignore
```

## 8. Deployment Architecture

The application uses separate hosting services for its frontend and backend.

| Component | Hosting platform |
|---|---|
| React frontend | Vercel |
| FastAPI backend | Railway |
| Source code | GitHub |

The frontend connects to the deployed backend using `VITE_API_BASE_URL`.

## 9. Request Flow

A typical user interaction follows this process:

1. The user interacts with a feature in the React frontend.
2. The frontend sends an HTTP request to the FastAPI backend.
3. FastAPI identifies the requested operation.
4. The backend accesses the relevant dataset, ML pipeline, or RAG components.
5. The backend processes the request and generates a response.
6. The response is returned to the frontend.
7. React displays the resulting information to the user.

