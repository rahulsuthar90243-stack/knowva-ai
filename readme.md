# Knowva AI

![Knowva AI logo](Frontend/public/banner.png)

Knowva AI is an AI-powered **Retrieval-Augmented Generation (RAG)** knowledge assistant that lets users upload documents and ask natural-language questions about their contents. It combines a React 19 workspace with an Express 5 API, **MongoDB** for user accounts, document metadata, and chat history, **Qdrant** as the vector database for semantic search, and **Google Gemini** for dense vector embeddings and context-grounded answer generation.

---

## Core AI & RAG Architecture

Knowva AI implements an end-to-end **RAG (Retrieval-Augmented Generation)** pipeline split into two stages: **Document Ingestion (Indexing)** and **Semantic Retrieval & Generation (Querying)**.

```mermaid
flowchart LR
  subgraph Ingestion["1. Document Ingestion & Indexing"]
    A["Upload PDF / DOCX / TXT<br/>(Multer, max 50 MB)"] --> B["Text Extraction<br/>(pdf-parse / mammoth / fs)"]
    B --> C["Word-Boundary Chunking<br/>(max 1000 chars/chunk)"]
    C --> D["Embedding Generation<br/>(gemini-embedding-001, 3072-dim)"]
    D --> E["Vector Upsert<br/>(Qdrant: knowva_db, Cosine)"]
    C --> F["Metadata Storage<br/>(MongoDB: DocumentModel)"]
  end

  subgraph Query["2. Retrieval & Answer Generation"]
    Q["User Question"] --> QE["Query Embedding<br/>(gemini-embedding-001)"]
    QE --> VS["Vector Search (Top-K=1)<br/>(Qdrant Cosine + userId filter)"]
    VS --> CTX["Retrieved Context Chunk"]
    CTX --> LLM["Gemini LLM<br/>(gemini-3.5-flash-lite, temp 0.2)"]
    Q --> LLM
    LLM --> ANS["Grounded Markdown Answer"]
  end
```

### AI Concepts Used in Knowva AI

| Concept | Implementation in Knowva AI | Details |
| --- | --- | --- |
| **RAG (Retrieval-Augmented Generation)** | `documentController.ts` + `askQuestion.controller.ts` | Grounds LLM responses in user-uploaded documents by retrieving relevant text chunks before generating an answer, reducing hallucinations. |
| **Document Text Extraction** | `Backend/src/servers/documentExtractor.ts` | Extracts raw text from `.pdf` (`pdf-parse`), `.docx` (`mammoth`), and `.txt` (`node:fs/promises`) files. |
| **Text Chunking** | `chunkText` in `documentController.ts` | Splits extracted text into chunks of up to **1,000 characters** (`MAX_CHUNK_LENGTH = 1000`), snapping to the last whitespace boundary within each window to avoid cutting words mid-token. |
| **Vector Embeddings** | `Backend/src/servers/embeddingGenerator.ts` | Converts both document chunks and user questions into **3072-dimensional** dense numerical vectors using Google's `gemini-embedding-001` model (`@google/genai`). |
| **Vector Database** | `Backend/src/dataBase/vector.db.js` & `vector.service.js` | Stores chunk vectors and payloads in **Qdrant** (`knowva_db` collection) using **Cosine** distance (`size: 3072`, `distance: "Cosine"`). |
| **Semantic Similarity Search** | `searchDocuments` in `vector.service.js` | Queries Qdrant with the question's embedding vector to retrieve the closest matching chunk (`limit: 1`), filtered by `userId` for strict per-user isolation. (`cosineSimilarity.ts` also provides an in-process cosine similarity utility.) |
| **Prompt Engineering & Grounding** | `Backend/src/servers/generateContent.ts` | Wraps retrieved context in `<context>` and `<question>` tags with a **document-first `SYSTEM_PROMPT`** that enforces factual accuracy, distinguishes document facts from general AI knowledge, and supports **English, Hindi, and Hinglish**. |
| **LLM Generation** | `gemini-3.5-flash-lite` | Generates concise, Markdown-formatted answers with `temperature: 0.2` (for high factual consistency) and `maxOutputTokens: 1000`. |
| **Greeting Fast-Path** | `askQuestion.controller.ts` | Detects simple greetings (`hi`, `hello`, `hey`, `yo`, `namaste`, `नमस्ते`) and replies immediately without invoking embedding or LLM APIs. |

---

## Tech Stack

- **Frontend:** React 19, Vite 8, `react-markdown`, `oxlint`
- **Backend:** Node.js 22+, Express 5, TypeScript (`tsx`, `nodemon`), Multer (50 MB file upload limit)
- **Databases:**
  - **MongoDB** (via Mongoose) — User accounts, document metadata & chunk counts, and persistent chat threads/messages
  - **Qdrant** (via `@qdrant/js-client-rest`) — Vector storage and cosine similarity search with `userId` `keyword` payload indexing
- **AI & Embeddings:** Google GenAI SDK (`@google/genai`) — `gemini-embedding-001` and `gemini-3.5-flash-lite`
- **Authentication & Security:** `bcrypt` password hashing, Google ID-token verification, `jsonwebtoken` (JWT) via HTTP-only `token` cookie or `Authorization: Bearer` header
- **DevOps & Containers:** Docker (`Backend/dockerfile`, `mongodb.yaml`) and GitHub Actions workflows (`.github/workflows/docker-publish.yml`, `Backend/.github/workflows/docker-build.yml`)

---

## Features

- **Account Authentication:** Register and sign in with email/password or Google. Authenticated API requests accept an HTTP-only JWT cookie or a Bearer token.
- **Document Upload & Indexing:** Upload PDF, DOCX, and TXT files up to 50 MB. The backend extracts text, chunks it, generates 3072-dim embeddings with Gemini, and indexes the vectors in Qdrant.
- **Document Library:** Search and filter uploaded documents by filename and file type, and inspect file sizes and indexed chunk counts.
- **Context-Aware Q&A:** Ask questions against your own indexed documents. Knowva embeds your query, retrieves the closest semantic match from Qdrant, and generates a grounded answer with Gemini.
- **Multi-User Isolation:** Qdrant queries filter on a `keyword`-indexed `userId` payload field so each user only searches their own documents.
- **Multilingual Support:** Supports questions and answers in English, Hindi, and Hinglish.
- **Persistent Chat History:** Create, revisit, and delete chat threads with messages saved in MongoDB.
- **Responsive Workspace:** React chat UI with a collapsible sidebar for chat history, citation cards, and a document library.

---

## Requirements

- Node.js 22 or newer and npm
- Docker (optional, for the included MongoDB and Mongo Express services)
- A MongoDB instance
- A Qdrant instance and API key
- A Google AI API key with Gemini access

---

## Configure the Backend

Create `Backend/.env`:

```env
PORT=5000
MONGODB_URL=mongodb://admin:qwerty@localhost:27017
DB_NAME=knowva
JWT_SECRET=replace-with-a-long-random-secret
QDRANT_URL=https://your-qdrant-instance
QDRANT_API_KEY=your-qdrant-api-key
GOOGLE_API_KEY=your-google-ai-api-key
GOOGLE_CLIENT_ID=your-google-oauth-web-client-id
```

`JWT_SECRET` is required for registration and authentication. The Gemini API key variable is `GOOGLE_API_KEY`. On startup, the backend connects to MongoDB and Qdrant, creates the `knowva_db` collection (`size: 3072`, `Cosine` distance) if needed, and ensures the `userId` `keyword` payload index exists.

### Set up Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/), create or select a project, configure the OAuth consent screen, and create an OAuth client ID with application type **Web application**.
2. Add your frontend origins to **Authorized JavaScript origins** (for example, `http://localhost:5173` and your deployed frontend URL). This app uses Google Identity Services ID tokens, so no redirect URI is required.
3. Set the same client ID in `Backend/.env` as `GOOGLE_CLIENT_ID` and in `Frontend/.env` as `VITE_GOOGLE_CLIENT_ID`:

   ```env
   # Backend/.env
   GOOGLE_CLIENT_ID=your-google-oauth-web-client-id
   ```

   ```env
   # Frontend/.env
   VITE_GOOGLE_CLIENT_ID=your-google-oauth-web-client-id
   ```

The backend verifies each Google ID token against `GOOGLE_CLIENT_ID` and only signs in users with a verified Google email. Existing accounts with the same verified email are linked to that Google identity. Keep environment files and secrets out of source control; restart the backend and frontend after changing these values.

To start the sample MongoDB and Mongo Express services from the repository root:

```bash
docker compose -f mongodb.yaml up -d
```

MongoDB is exposed on `localhost:27017`; Mongo Express is available at `http://localhost:8081`. The sample MongoDB credentials are `admin` / `qwerty`. Change the connection string and credentials if you use a different setup.

---

## Run Locally

In one terminal, install dependencies and start the backend:

```bash
cd Backend
npm install
npm start
```

The API listens on `http://localhost:5000` by default. Visiting `/` returns a server health message. The backend requires MongoDB, Qdrant, and a valid `GOOGLE_API_KEY` to be reachable for document indexing and question answering.

In a second terminal, install dependencies and start the frontend:

```bash
cd Frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to `http://localhost:5000`.

---

## API Reference

All endpoints are served by the backend. Except for registration and login, the routes below require a valid `token` session cookie or `Authorization: Bearer <token>` header. JSON endpoints use `application/json`; document upload uses `multipart/form-data`.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account. JSON: `username`, `email`, `password` (at least 8 characters and a number or symbol). |
| `POST` | `/api/auth/login` | Sign in. JSON: `email`, `password`. Sets the HTTP-only `token` cookie. |
| `POST` | `/api/auth/google` | Sign in or register with Google. JSON: `credential` (Google Identity Services ID token). Sets the HTTP-only `token` cookie. |
| `POST` | `/api/auth/logout` | Clear the session cookie. |
| `GET` | `/api/auth/profile` | Get the signed-in user's profile. |
| `GET` | `/api/users` | List usernames and emails (authenticated). |
| `POST` | `/api/upload` | Upload one file in the `document` field. Accepts PDF, DOCX, or TXT up to 50 MB, chunks text, generates embeddings, and upserts vectors into Qdrant. |
| `GET` | `/api/files` | List the signed-in user's documents and indexing metadata (`fileType`, `fileSize`, `chunkedTextLength`). |
| `DELETE` | `/api/files/:id` | Delete a document record owned by the signed-in user. |
| `POST` | `/api/ask` | Ask a question. JSON: `question`. Embeds the query, searches the signed-in user's Qdrant vectors, and generates a Gemini answer. |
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

---

## Project Layout

```text
Backend/
  app.ts                             Express app setup, CORS, and API route mounting
  server.js                          Startup sequence (MongoDB, Qdrant init, legacy ownership migration)
  dockerfile                         Node 22 Alpine container image for the backend
  src/
    controllers/
      askQuestion.controller.ts      RAG query pipeline (greeting fast-path, embedding, vector search, LLM call)
      documentController.ts          Upload, word-boundary chunking, embedding, Qdrant upsert, file CRUD
      cosineSimilarity.ts            In-process cosine similarity helper for embedding vectors
      chatController.ts              Chat thread and message persistence
      userController.ts              Registration, login, logout, profile
    dataBase/
      db.js                          MongoDB connection
      vector.db.js                   Qdrant client, knowva_db collection (3072-dim Cosine), userId index
    middlewares/
      auth.moddleware.ts             JWT verification (cookie or Bearer token)
      uploadMiddleware.ts            Multer disk storage, extension validation, 50 MB limit
    models/                          Mongoose schemas (user, document, chat, askQuestion)
    routers/                         Express routers (auth/user, document/ask, chat)
    servers/
      documentExtractor.ts           PDF, DOCX, and TXT text extraction
      embeddingGenerator.ts          Google Gemini embedding generation (gemini-embedding-001)
      generateContent.ts             Gemini LLM generation (gemini-3.5-flash-lite) with RAG system prompt
      vector.service.js              Qdrant upsert and user-scoped vector similarity search
Frontend/
  src/
    components/                      ChatHeader, ChatInput, ChatMessage, ChatPanel, CitationCard, DocumentCard, DocumentLibrary, Sidebar
    pages/                           Signup/login page
    services/                        API client wrappers (chatService, documentService, userService)
mongodb.yaml                         Sample MongoDB and Mongo Express Docker Compose services
```

---

## Build and Lint

The frontend provides build and lint scripts:

```bash
cd Frontend
npm run lint
npm run build
```

The backend package currently defines `start` and `dev` scripts (`tsx server.js` / `nodemon`) and does not define an automated test script.
