# AGENTS.md

## Project overview

`ai-blueprint` is a minimal "hello world" AI web app template: a React button click
calls a FastAPI backend, which calls the Google Gemini API, and the response flows
back to the UI. There is no auth, no database, and no retry/fallback chaining — it's
an intentionally simple starting scaffold meant to be extended for real projects, not
a production-hardened app.

## Structure

```
ai-blueprint/
├── docker-compose.yml            backend (8090→8000) + frontend (5180→5173)
├── backend/
│   ├── pyproject.toml             uv project config, deps, ruff/mypy/pytest config
│   ├── .env.example                GEMINI_API_KEY=
│   ├── src/ai_backend/
│   │   ├── main.py                 FastAPI app: POST /api/say-hi, GET /health
│   │   └── ai_client.py            say_hi() — single async Gemini call
│   └── tests/test_ai_client.py
└── frontend/
    ├── package.json                 scripts: dev, build, preview
    ├── vite.config.ts               host:true, port 5173
    └── src/
        ├── main.tsx                 entry point
        ├── App.tsx                  single component: button + fetch to backend
        └── App.css
```

## Tech stack

- **Backend**: FastAPI (async) + uvicorn, Python ≥3.10, managed with `uv`. LLM calls
  via `google-genai` (`google.genai`, async `client.aio.models.generate_content`,
  model `gemini-3.1-flash-lite`). Pydantic for response schemas.
- **Frontend**: React 18 + Vite 6 + TypeScript (strict). No state library, no UI
  library — plain `useState` and CSS.
- **Infra**: Docker Compose for both services; CI runs the same commands as below.

## Setup & running

**Docker (recommended):**
```
cp backend/.env.example backend/.env   # add GEMINI_API_KEY
docker compose up --build
# open http://localhost:5180
```

**Without Docker:**
```
# backend
cd backend && uv sync
export GEMINI_API_KEY=...
uv run uvicorn ai_backend.main:app --reload   # http://localhost:8000

# frontend
cd frontend && npm install && npm run dev     # http://localhost:5173
```

Frontend reads `VITE_BACKEND_URL` (build-time, falls back to `http://localhost:8000`)
and calls `POST {BACKEND_URL}/api/say-hi`. In Docker Compose this is baked in at build
time as `http://localhost:8090`, not runtime-configurable. CORS on the backend is wide
open (`allow_origins=["*"]`).

## Commands

- Backend tests: `cd backend && uv run pytest`
- Backend lint: `cd backend && uv run ruff check .`
- Backend type check: `cd backend && uv run mypy .`
- Frontend build (also acts as its only check): `cd frontend && npm run build`
  (runs `tsc -b && vite build`)

There is no frontend test suite or lint config, and no Makefile/justfile — use the
plain `uv run` / `npm run` commands above, which mirror CI exactly.

## Conventions

- **Simplicity is deliberate**: don't add retries, fallback chains, or multi-call
  orchestration to `ai_client.py` unless the task actually calls for it — the point of
  this repo is to stay a clear extension point.
- **src-layout**: backend package lives under `src/ai_backend`; ruff bans relative
  imports (`ban-relative-imports = "all"`) — use absolute imports.
- **Config via env var directly**: no settings module; `GEMINI_API_KEY` is read via
  `os.environ` inside a private `_client()` factory in `ai_client.py`. Follow this
  pattern rather than introducing `pydantic-settings` unless asked.
- **Error handling**: FastAPI endpoint catches exceptions broadly and re-raises as
  `HTTPException(500, str(e))` chained with `from e`.
- **Testing**: backend tests mock the Gemini SDK via `unittest.mock.patch.object` +
  `SimpleNamespace` fakes, not a DI framework or fixtures beyond `tests/__init__.py`.
- **Frontend state**: explicit tri-state `Status` type (`idle`/`loading`/`done`)
  rather than separate booleans.
- **Docker ports**: host ports 8090/5180 are intentionally non-standard to avoid
  clashing with other services — keep this in mind if editing `docker-compose.yml`.
