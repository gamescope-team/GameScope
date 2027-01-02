# GameScope Frontend and User Guide

## 1. Introduction

GameScope provides an interactive web interface for exploring historical video game sales data, viewing market analytics, estimating global sales, and asking questions through an AI-powered chatbot.

The frontend is developed using React and Vite, with Recharts for interactive data visualizations.

The deployed frontend is hosted on Vercel.

**Application URL:**  
https://game-scope-seven.vercel.app

## 2. Main Features

### 2.1 Dashboard

The dashboard provides an overview of the video game market through summary statistics and visualizations.

It includes:

- Total number of games.
- Total global sales.
- Number of gaming platforms.
- Number of game genres.
- Genre-wise sales charts.
- Platform-wise sales charts.

### 2.2 Filters

Users can explore the dataset using available filtering options.

Filters include:

- Genre.
- Platform.
- Publisher.
- Release year.

These filters help users narrow down the displayed game records and explore specific market segments.

### 2.3 Games Table

The games section allows users to explore individual game records.

Users can:

- View game information.
- Search for records.
- Filter records using available criteria.
- Navigate through paginated results.

### 2.4 Sales Prediction

GameScope provides a machine learning prediction interface.

Users enter four game attributes:

1. Platform.
2. Genre.
3. Publisher.
4. Release year.

The frontend sends these values to the backend prediction endpoint.

The trained Random Forest pipeline generates an estimated global sales value, displayed in million units.

The prediction is an estimate based on historical data and should not be treated as guaranteed future performance.

### 2.5 RAG Chatbot

The chatbot allows users to ask natural-language questions about gaming-related information contained in the project's document knowledge base.

The frontend sends the question to the backend `/chat` endpoint.

The backend retrieves relevant document passages and generates an answer using the RAG pipeline.

Source information is returned with the chatbot response when available.

### 2.6 About Page

The About section provides information about the GameScope project and its purpose.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Development server and build tool |
| Recharts | Interactive charts |
| JavaScript | Application logic |
| CSS | Styling and layout |
| FastAPI | Backend communication |

## 4. How to Use GameScope

### Step 1: Open the Application

Visit:

https://game-scope-seven.vercel.app

### Step 2: Explore the Dashboard

Review the summary cards and charts to understand the overall historical video game market.

### Step 3: Apply Filters

Select available genres, platforms, publishers, or release years to explore specific subsets of the dataset.

### Step 4: Explore Game Records

Open the games section to search, filter, and browse individual records.

### Step 5: Predict Global Sales

Navigate to the prediction section.

Enter the required game attributes and submit the form to receive an estimated global sales value.

### Step 6: Ask the Chatbot

Open the chatbot and enter a question related to the available gaming knowledge base.

Review the generated answer and its available source references.

## 5. Frontend and Backend Communication

The frontend communicates with the FastAPI backend through HTTP requests.

The backend base URL is configured through:

`VITE_API_BASE_URL`

The frontend uses the backend endpoints to retrieve analytics, game records, predictions, and chatbot responses.

## 6. Limitations

- Analytics represent historical dataset information.
- Machine learning predictions are estimates and may contain substantial errors.
- Chatbot responses depend on the retrieved PDF knowledge base.
- Chatbot retrieval may occasionally return incomplete or irrelevant information.

## 7. Conclusion

The GameScope frontend brings the project's data analytics, machine learning, and document-based question-answering capabilities together in one interactive web application.

It allows users to explore historical gaming information without directly working with the underlying Python notebooks or backend code.

