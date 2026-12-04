# Knowva AI

Knowva AI is a document question-answering project. Its backend accepts PDF, DOCX, and TXT files, extracts and chunks their text, creates embeddings, finds relevant context for a question, and asks Google Gemini to generate an answer. MongoDB stores document and user records, and Qdrant stores document vectors.

> The `Frontend` directory is currently the default React + Vite starter screen. The document upload and question-answering API is available in `Backend`.

## Requirements

- Node.js and npm
- MongoDB
- A Qdrant instance
- A Google AI API key for Gemini

## Configuration

Create `Backend/.env` with these values:

```env
PORT=5000
MONGODB_URL=mongodb://admin:qwerty@localhost:27017
DB_NAME=knowva
QDRANT_URL=https://your-qdrant-instance
QDRANT_API_KEY=your-qdrant-api-key
GOOGLE_API=your-google-ai-api-key
```

`MONGODB_URL` is the MongoDB connection URL. The backend sets the database name from `DB_NAME` and uses `authSource=admin`. The MongoDB credentials above match the sample Docker Compose configuration; change them if your MongoDB instance uses different credentials.

To start the sample MongoDB and Mongo Express services from the repository root:

```bash
docker compose -f mongodb.yaml up -d
```

Mongo Express is then available at `http://localhost:8081`.

## Run locally

Start the backend in one terminal:

```bash
cd Backend
npm install
npm run dev
```

The API listens on the configured `PORT`. Visit `http://localhost:5000/` (or your configured port) to check that it started.

Start the frontend in a second terminal:

```bash
cd Frontend
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

## API

All routes are prefixed with `/api`.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/upload` | Upload a document and ask a question about it. Send multipart form data with `document` (PDF, DOCX, or TXT) and `question` (text). |
| `POST` | `/api/user` | Create a user. Send JSON with `username`, `email`, and `password`. |
| `GET` | `/api/users` | List users without their password hashes. |

The upload response includes an `answer` and the created `documentId`. Document processing requires MongoDB, Qdrant, and Google AI credentials to be configured and reachable.

Example upload with cURL:

```bash
curl -X POST http://localhost:5000/api/upload \
  -F "document=@./example.pdf" \
  -F "question=What is this document about?"
```

## Build and checks

The project does not currently define automated test scripts. Available frontend checks are:

```bash
cd Frontend
npm run lint
npm run build
```

For a backend smoke check, start the backend and request its health response:

```bash
curl http://localhost:5000/
```

## Project layout

```text
Backend/   Express API, MongoDB models, document processing, embeddings, and Qdrant integration
Frontend/  React + Vite starter application
mongodb.yaml  Sample MongoDB and Mongo Express services
```
