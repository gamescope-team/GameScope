# GameScope Environment Setup

## 1. Overview

GameScope uses environment variables to configure external API access and communication between the frontend and backend.

The project uses separate configuration values for the backend and frontend.

## 2. Backend Environment Variable

### GROQ_API_KEY

The backend requires a Groq API key to communicate with the Groq language model used by the RAG chatbot.

Create a file named `.env` in the project root directory.

Add the following configuration:

```env
GROQ_API_KEY=your_groq_api_key_here
```

Replace the placeholder with your actual API key.

**Important:** Never share the actual API key or commit the `.env` file to GitHub.

The backend loads this variable using `python-dotenv`.

## 3. Frontend Environment Variable

### VITE_API_BASE_URL

The frontend uses this variable to determine the backend API address.

For local development, create a `.env` file inside the `frontend/` directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

For the deployed application, configure the variable in the Vercel project settings:

```env
VITE_API_BASE_URL=https://gamescope-production-b82830a4.up.railway.app
```

The frontend reads this setting through `import.meta.env.VITE_API_BASE_URL`.

If the variable is not defined, the frontend code uses `http://127.0.0.1:8000` as its default address.

After changing frontend environment variables, rebuild or redeploy the frontend so the updated configuration takes effect.

## 4. Security Configuration

The project's root `.gitignore` includes:

```gitignore
# Secret environment variables
.env
```

This prevents the root `.env` file from being tracked by Git.

The actual API key must remain private. Documentation, screenshots, and GitHub commits should contain only placeholder values.

## 5. Environment Variable Summary

| Variable | Location | Required for |
|---|---|---|
| `GROQ_API_KEY` | Project root `.env` | Backend chatbot |
| `VITE_API_BASE_URL` | Frontend `.env` or Vercel settings | Frontend-backend communication |

