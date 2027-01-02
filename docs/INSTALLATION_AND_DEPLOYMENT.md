# GameScope Installation and Deployment Guide

## 1. Prerequisites

The following tools are required for local development:

- Python 3.13
- Node.js and npm
- Git
- A code editor such as VS Code or PyCharm

Docker is optional for running the backend locally.

## 2. Clone the Repository

Clone the GameScope GitHub repository:

```bash
git clone <GITHUB_REPOSITORY_URL>
cd GameScope
```

## 3. Backend Setup

### Create a virtual environment

```bash
python -m venv .venv
```

### Activate the environment

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Windows CMD:

```cmd
.venv\Scripts\activate.bat
```

### Install backend dependencies

```bash
pip install -r backend/requirements.txt
```

### Configure environment variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
```

Never commit the actual API key.

### Start the backend

From the project root:

```bash
python -m uvicorn backend.main:app --reload
```

The backend will normally be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

## 4. Frontend Setup

Open a terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Vite will display the local frontend address in the terminal, normally:

`http://localhost:5173`

## 5. Docker Setup

The project includes a Dockerfile for packaging the backend.

The Dockerfile:

- Uses the Python 3.13 slim image.
- Installs dependencies from `backend/requirements.txt`.
- Copies the backend and data directories.
- Exposes port 8000.
- Starts the FastAPI application using Uvicorn.
- Supports a dynamically assigned `PORT` environment variable.

Build the image from the project root:

```bash
docker build -t gamescope-backend .
```

Run the container:

```bash
docker run -p 8000:8000 -e GROQ_API_KEY=your_groq_api_key_here gamescope-backend
```

Keep the actual API key private.

## 6. Deployment

GameScope uses separate hosting platforms for its frontend and backend.

### Backend — Railway

The FastAPI backend is deployed on Railway.

**Backend URL:**

https://gamescope-production-b82830a4.up.railway.app

**Health endpoint:**

https://gamescope-production-b82830a4.up.railway.app/health

**API documentation:**

https://gamescope-production-b82830a4.up.railway.app/docs

The backend uses the Dockerfile for container configuration and supports Railway's assigned port through the `PORT` environment variable.

The `GROQ_API_KEY` must be configured as a private Railway environment variable.

### Frontend — Vercel

The React frontend is deployed on Vercel.

**Frontend URL:**

https://game-scope-seven.vercel.app

The frontend environment variable is configured as:

```env
VITE_API_BASE_URL=https://gamescope-production-b82830a4.up.railway.app
```

This allows the deployed frontend to communicate with the Railway backend.

## 7. Deployment Architecture

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Railway |
| Container configuration | Docker |
| Source code | GitHub |

## 8. Verification

After starting or deploying the application, verify the following:

1. Open the frontend.
2. Check whether dashboard statistics load.
3. Test the available filters.
4. Browse the games table.
5. Submit a sales prediction.
6. Ask a question through the chatbot.
7. Open the backend health endpoint.
8. Open the Swagger API documentation.

## 9. Troubleshooting

### Backend connection failure

Check that the backend is running and that `VITE_API_BASE_URL` points to the correct address.

### Missing Groq API key

Verify that `GROQ_API_KEY` is configured in the backend environment.

### Frontend dependency errors

Run:

```bash
npm install
```

inside the frontend directory.

### Backend dependency errors

Activate the Python virtual environment and run:

```bash
pip install -r backend/requirements.txt
```

### Docker port issues

Ensure the host port mapping matches the port used by the container.

