# EduMate

An AI-powered educational assessment platform that transforms PDF study materials into Bloom's Taxonomy-aligned question papers and answer keys using Retrieval-Augmented Generation (RAG).

### Demo

[![EduMate Demo](https://img.youtube.com/vi/yZfxlsSSA7Q/0.jpg)](https://www.youtube.com/watch?v=yZfxlsSSA7Q)

## Documentation

For additional project documentation, visit: [EduMate Docs](https://suyash-sketch-edu-mate-68.mintlify.app/introduction)

---

## Features

- **PDF Upload & Asynchronous Indexing** — Upload PDF study materials which are extracted (`pypdf`), split into chunks (`RecursiveCharacterTextSplitter`), embedded, and indexed into isolated Qdrant collections via Redis/Valkey + RQ background workers.
- **Mixed Question Generation (MCQs + Subjective)** — Configure exact counts for both Multiple Choice Questions and Subjective Questions alongside per-level Bloom's Taxonomy targets (`Remember`, `Understand`, `Apply`, `Analyze`, `Evaluate`, `Create`) with automatic proportional allocation across question types.
- **Strict Blind Exam Mode** — Uses structured Pydantic outputs (`MCQOutput`, `SubjectiveOutput`) and exam-design prompts so generated questions, model answers, and teaching explanations never leak PDF filenames or page numbers.
- **Question Paper & Answer Key Views** — Switch cleanly between student-ready Question Paper mode and Answer Key mode (showing highlighted MCQ answers, subjective model answers, and expandable explanations), or regenerate a fresh set of questions from the same indexed PDF.
- **Word Document Export (`.docx`)** — Download formatted `EduMate_Question_Paper.docx` and `EduMate_Answer_Key.docx` files directly in the browser, including separate sections for MCQs and Subjective questions.
- **User Authentication & Assessment History** — JWT-based signup, login, current-user lookup, password reset flow, and PostgreSQL (`JSONB`) persistence to view or re-download past assessments.
- **UI Utilities** — Glassmorphism dashboard with Light/Dark theme toggle and an interactive Bloom's Taxonomy Guide modal.

---

## How It Works

1. **Upload & Queue:** The React frontend uploads a PDF to `POST /chunking`. FastAPI saves the file under `uploads/`, creates a unique Qdrant collection name (`edu_mate_<uuid>`), and enqueues an indexing job in Valkey/Redis (`rq`).
2. **Chunk & Embed (RQ Worker):** The background RQ worker loads the PDF pages, splits them into overlapping chunks (`chunk_size=2000`, `chunk_overlap=500`), generates vector embeddings via the configured OpenAI-compatible embeddings endpoint (`http://localhost:8081/v1`), and stores them in Qdrant (`http://localhost:6333`).
3. **Generate Assessment:** Submitting the form sends `POST /generate` with the chapter/topic query, collection name, MCQ/subjective counts, and Bloom's level breakdown. An RQ worker retrieves the top-k relevant chunks from Qdrant, allocates Bloom's counts proportionally between MCQs and subjective questions, and calls the LLM (`http://127.0.0.1:8080/v1` by default) to produce structured JSON.
4. **Save & Export:** The frontend polls `GET /job_status`, displays the generated questions, saves the assessment to PostgreSQL via `POST /api/assessments/save`, and lets educators export `.docx` question papers and answer keys client-side.

---

## Tech Stack

- **Backend:** FastAPI · Python 3.12 · SQLAlchemy · PostgreSQL 18 · Valkey (Redis) + RQ · Qdrant · LangChain (`langchain-qdrant`, `langchain-community`, `langchain-text-splitters`, `langchain-openai`) · PyPDF · PyJWT & bcrypt
- **AI / Inference:** Local `llama.cpp` servers (OpenAI-compatible API for `Qwen3-Embedding-0.6B-GGUF` embeddings and local chat models) with commented configuration options for Google Gemini (`GEMINI_API_KEY`) and Ollama
- **Frontend:** React 19 · Vite 7 · Tailwind CSS · Framer Motion · React Router · Axios · Lucide React · `docx` & `file-saver`

---

## Project Structure

```text
edu_mate/
├── backend/
│   ├── main.py                              # Uvicorn entrypoint (port 8000)
│   ├── pyproject.toml                       # Python 3.12+ dependencies (managed with uv)
│   ├── uv.lock   
│   └── app/
│       ├── main.py                          # FastAPI app, DB table init, static frontend mount
│       ├── api/v1/endpoints/
│       │   ├── auth.py                      # /api/signup, /login, /me, /forgot-password, /reset-password
│       │   ├── assessments.py               # /api/assessments/save, /history, /{id}
│       │   └── generation.py                # /chunking, /chunking/status, /generate, /chat, /job_status
│       ├── core/
│       │   ├── config.py                    # Paths & JWT settings
│       │   ├── rq_client.py                 # Redis/Valkey RQ queue client
│       │   └── security.py                  # Password hashing & JWT dependency
│       ├── db/database.py                   # SQLAlchemy engine & session setup
│       ├── models/                          # User and Assessment ORM models
│       ├── schemas/                         # Pydantic request/response & LLM output schemas
│       └── services/
│           ├── document_indexing.py         # PDF loading, chunking & Qdrant indexing
│           ├── question_generator.py        # RAG retrieval, Bloom allocation & LLM generation
│           └── prompts.py                   # MCQ & Subjective exam system prompts
├── containers/
│   ├── docker-compose-postgres.yml          # PostgreSQL 18 container
│   ├── docker-compose-qdrant.yml            # Qdrant vector database container
│   ├── docker-compose-valkey.yml            # Valkey (Redis-compatible) container
│   └── docker-compose-ollama.yml            # Optional Ollama + Open WebUI container
└── frontend/
    ├── vite.config.js                       # Dev server proxy to FastAPI (127.0.0.1:8000)
    └── src/
        ├── App.jsx                          # Dashboard, History, Settings, About, Routing
        ├── api.js                           # Axios API helpers
        ├── context/                         # AuthContext (sessionStorage JWT) & ThemeContext
        └── components/                      # FileUpload, AssessmentView (.docx export), Auth forms, Guide
```

---

## Getting Started

### Prerequisites

- **Python 3.12+** (`.python-version` targets `3.12`)
- **[uv](https://docs.astral.sh/uv/)** package manager
- **Node.js `^20.19.0` or `>=22.12.0`** (required by Vite 7) and **npm**
- **Docker** and **Docker Compose**
- **AI Inference Runtime:** [`llama.cpp`](https://github.com/ggml-org/llama.cpp) (`llama-server`) for local embeddings & generation, **or** a Google Gemini API key (see [AI Provider Configuration](#ai-provider-configuration))

---

### 1. Start Infrastructure Containers

The repository includes ready-to-use Compose files under [`containers/`](containers):

> **Note:** `containers/docker-compose-postgres.yml` uses the `:Z` SELinux volume flag for Linux hosts. If you are on macOS or a system without SELinux, remove `:Z` from the volume line before running it.

```bash
# copy the compose files to different folders
mkdir ~/postgres ~/qdrant ~/valkey

cp containers/docker-compose-postgres.yml ~/postgres/docker-compose.yml

cp containers/docker-compose-qdrant.yml ~/qdrant/docker-compose.yml

cp containers/docker-compose-valkey.yml ~/valkey/docker-compose.yml

# Start PostgreSQL 18 (user: edumate_user, pass: edumate_pass, db: edumate, port: 5432)
cd ~/postgres
docker compose up -d


# Start Qdrant (REST/WebUI: 6333, gRPC: 6334)
cd ~/qdrant
docker compose up -d

# Start Valkey / Redis-compatible queue broker (port: 6379)
cd ~/valkey
docker compose up -d
```

Optional verification for PostgreSQL:

```bash
docker exec -it postgres-dev psql -U edumate_user -d edumate
```

---

### 2. Start AI Servers (`llama.cpp` — Default Configuration)

By default, the backend expects two local OpenAI-compatible servers:
- **Embeddings server** on `http://localhost:8081/v1` (configured in `backend/app/services/document_indexing.py` and `backend/app/services/question_generator.py`)
- **Reasoning / Chat LLM server** on `http://127.0.0.1:8080/v1` (configured in `backend/app/services/question_generator.py`)

Example commands using `llama-server` (adjust `-m`, `--device`, `-ngl`, and thread counts for your hardware):

```bash
# Terminal A — Embeddings server (port 8081)
llama-server \
  -hf Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0 \
  --embeddings \
  --pooling last \
  --device CUDA0 \
  -ngl 20 \
  -c 4096 \
  -np 1 \
  -t 6 \
  -tb 6 \
  -b 512 \
  -ub 256 \
  --port 8081

# Terminal B — Chat / Reasoning LLM server (port 8080)
cd ~/miniproject/llama-cpp-turboquant
./build/bin/llama-server \
  -m /path/to/your/model.gguf \
  --device CUDA0 \
  -ngl 50 \
  -fa on \
  -c 32768 \
  -np 1 \
  --cache-type-k q8_0 \
  --cache-type-v turbo4 \
  --jinja \
  --host 127.0.0.1 \
  --port 8080
```

#### AI Provider Configuration

- If you prefer **Google Gemini API** instead of local `llama.cpp`:
  1. Create `backend/.env` with `GEMINI_API_KEY=your_api_key_here`.
  2. In `backend/app/services/question_generator.py`, switch `open_ai_client` and `_embedding_model()` to the commented Gemini OpenAI-compatible client blocks (and ensure `model` matches the desired Gemini model, e.g., `gemini-2.5-flash-lite`).
  3. In `backend/app/services/document_indexing.py`, switch `embedding_model` to the commented Gemini embeddings block so indexing and retrieval use the same embedding space.
- If you prefer **Ollama**, `containers/docker-compose-ollama.yml` and commented `OllamaEmbeddings` blocks are also present in the service files (update the volume path in the compose file for your machine).

---

### 3. Backend Setup & Run (API + RQ Worker)

1. **Install dependencies:**

   ```bash
   cd backend
   uv sync
   ```

2. **Environment variables:**
   Create `backend/.env` for local secrets. Generate a JWT secret with at least 32 random bytes:

   ```bash
   python -c "import secrets; print('SECRET_KEY=' + secrets.token_urlsafe(48))" >> .env
   ```

   Add `GEMINI_API_KEY=your_api_key_here` to the same file if using Gemini. Keep the generated `SECRET_KEY` stable across restarts and instances. Replacing a deployed JWT secret invalidates existing login and password-reset tokens; coordinate any production rotation instead of changing it silently.

3. **Start the FastAPI server** (from inside `backend/`):

   Database tables (`users` and `assessments`) are created automatically on startup via `Base.metadata.create_all(bind=engine)` in `backend/app/main.py`.

   ```bash
   cd backend
   uv run uvicorn main:app --reload --port 8000
   ```

4. **Start the RQ background worker** (required, in a separate terminal from inside `backend/`):

   ```bash
   cd backend
   uv run rq worker
   ```

   > **Important:** PDF indexing (`/chunking`) and assessment generation (`/generate`) are queued via RQ. Without a running `rq worker`, jobs will remain in `queued` state indefinitely.

---

### 4. Frontend Setup & Run

#### Development Mode

Vite serves the React UI on `http://localhost:5173` and proxies `/api`, `/chunking`, `/chat`, `/generate`, and `/job_status` to `http://127.0.0.1:8000`:

```bash
cd frontend
npm install
npm run dev
```

#### Production Build (Served by FastAPI)

When `frontend/dist/index.html` exists, FastAPI mounts and serves the built frontend directly on `http://localhost:8000`:

```bash
cd frontend
npm install
npm run build
```

---

## API Overview

| Group | Endpoints | Purpose |
| :--- | :--- | :--- |
| **Auth** (`/api`) | `POST /signup`, `POST /login`, `GET /me`, `POST /forgot-password`, `POST /reset-password` | User registration, OAuth2 JWT login, profile lookup, and password reset |
| **Generation** | `POST /chunking`, `GET /chunking/status`, `POST /generate`, `POST /chat`, `GET /job_status` | Queue PDF indexing and Bloom's-aligned MCQ/subjective generation jobs |
| **Assessments** (`/api/assessments`) | `POST /save`, `GET /history`, `GET /{assessment_id}` | Persist, list, and fetch saved user assessments |

---

## Development Notes & Current Limitations

- **Password Reset Flow:** No SMTP server is configured; `POST /api/forgot-password` logs the reset URL to the backend terminal and returns `reset_token` in the JSON response so the UI can reset passwords in development.
- **Unfinished UI Panels:** The `Settings` navigation tab currently displays a `"Settings panel coming soon."` placeholder.
- **Export Formats:** Client-side export currently generates `.docx` files (`EduMate_Question_Paper.docx` and `EduMate_Answer_Key.docx`).
