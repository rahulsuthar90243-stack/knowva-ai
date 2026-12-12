# Knowva AI

![Knowva AI logo](Frontend/public/banner.png)

Knowva AI lets users upload documents and ask questions about their contents. It combines a React workspace with an Express API, MongoDB for accounts and chat history, Qdrant for document vectors, and Google Gemini for embeddings and generated answers.

## Features

- Register and sign in with an email and password. Authenticated API requests use an HTTP-only JWT cookie.
- Upload PDF, DOCX, and TXT files up to 50 MB. The backend extracts text, splits it into chunks, and indexes the chunks in Qdrant.
- Search and filter the document library by filename and file type, and view file sizes and indexed chunk counts.
- Ask questions against the signed-in user's indexed documents. Knowva retrieves the closest matching text chunk and uses Gemini to draft an answer.
- Create, revisit, and delete chat threads. Chat messages and thread titles are saved in MongoDB.
- Use the responsive chat workspace with a sidebar for chat history and a document library.

## Requirements

- Node.js 22 or newer and npm
- Docker (optional, for the included MongoDB and Mongo Express services)
- A MongoDB instance
- A Qdrant instance and API key
- A Google AI API key with Gemini access

## Configure the backend

Create `Backend/.env`:

```env
PORT=5000
MONGODB_URL=mongodb://admin:qwerty@localhost:27017
DB_NAME=knowva
JWT_SECRET=replace-with-a-long-random-secret
QDRANT_URL=https://your-qdrant-instance
QDRANT_API_KEY=your-qdrant-api-key
GOOGLE_API_KEY=your-google-ai-api-key
```

`JWT_SECRET` is required for registration and authentication. The Google key variable is `GOOGLE_API_KEY`. On startup, the backend connects to MongoDB and Qdrant, creates the `knowva_db` collection if needed, and ensures its user ID payload index exists.

To start the sample MongoDB and Mongo Express services from the repository root:

```bash
docker compose -f mongodb.yaml up -d
```

MongoDB is exposed on `localhost:27017`; Mongo Express is available at `http://localhost:8081`. The sample MongoDB credentials are `admin` / `qwerty`. Change the connection string and credentials if you use a different setup.

## Run locally

In one terminal, install dependencies and start the backend:

```bash
cd Backend
npm install
npm start
```

The API listens on `http://localhost:5000` by default. Visiting `/` returns a simple server health message. The backend needs MongoDB, Qdrant, and the configured Gemini key to be reachable for document indexing and question answering.

In a second terminal, install dependencies and start the frontend:

```bash
cd Frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to `http://localhost:5000`.

## API

All endpoints are served by the backend. Except for registration and login, the routes below require a valid session cookie or a bearer JWT. JSON endpoints use `application/json`; document upload uses `multipart/form-data`.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account. JSON: `username`, `email`, `password` (at least 8 characters and a number or symbol). |
| `POST` | `/api/auth/login` | Sign in. JSON: `email`, `password`. Sets the session cookie. |
| `POST` | `/api/auth/logout` | Clear the session cookie. |
| `GET` | `/api/auth/profile` | Get the signed-in user's profile. |
| `GET` | `/api/users` | List usernames and emails (authenticated). |
| `POST` | `/api/upload` | Upload one file in the `document` field. Accepts PDF, DOCX, or TXT up to 50 MB. |
| `GET` | `/api/files` | List the signed-in user's documents and indexing metadata. |
| `DELETE` | `/api/files/:id` | Delete a document record owned by the signed-in user. |
| `POST` | `/api/ask` | Ask a question. JSON: `question`. Searches the signed-in user's indexed document chunks. |
| `GET` | `/api/chats` | List the signed-in user's chat threads. |
| `POST` | `/api/chats` | Create an empty chat thread. |
| `GET` | `/api/chats/:id` | Get a chat thread and its messages. |
| `POST` | `/api/chats/:id/messages` | Append 1–20 user or assistant messages. |
| `DELETE` | `/api/chats/:id` | Delete a chat thread. |

Example question request (after signing in and retaining the session cookie):

```bash
curl -X POST http://localhost:5000/api/ask \
  -H "Content-Type: application/json" \
  -H "Cookie: token=YOUR_SESSION_TOKEN" \
  -d '{"question":"What are the main points in my documents?"}'
```

## Project layout

```text
Backend/   Express API, authentication, document extraction, Gemini, MongoDB, and Qdrant integration
Frontend/  React and Vite chat workspace
mongodb.yaml  Sample MongoDB and Mongo Express services
```

## Build and lint

The frontend provides build and lint scripts:

```bash
cd Frontend
npm run lint
npm run build
```

The backend package currently defines `start` and `dev` scripts but no automated test script.
