# ai-engineer-blueprint

A minimal, "hello world" example of an AI-powered web app, meant as a starting template.

**What it does:** you click a button in a web page, that click travels to a backend server,
the backend asks Google's Gemini AI a question, and the AI's answer travels back and shows up
on the page.

```
React button (frontend)  →  FastAPI server (backend)  →  Gemini AI  →  back to the button
```

There is no login system, no database, and no complicated AI logic (no retries, no multiple
AI providers, no chaining several AI calls together). It's intentionally as simple as possible
so it's easy to read and use as a starting point for a real project.

## Project layout

```
backend/    A small FastAPI server. One endpoint: POST /api/say-hi, which calls Gemini
            and returns its reply as JSON.
frontend/   A small React app. One button: "Say hi to AI", which calls the backend.
docker-compose.yml   Runs both of the above together.
```

## Running it with Docker (recommended)

1. Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `backend/.env.example` to `backend/.env` and paste your key in:
   ```
   GEMINI_API_KEY=your-key-here
   ```
3. From the repository root, run:
   ```shell
   docker compose up --build
   ```
4. Open <http://localhost:5180> in your browser and click "Say hi to AI".

   (Ports 8090/5180 are used instead of the usual 8000/5173 to avoid clashing with other
   services already running on this machine — see `docker-compose.yml`.)

## Running it without Docker (for development)

**Backend** (requires [uv](https://docs.astral.sh/uv/)):

```shell
cd backend
uv sync
export GEMINI_API_KEY=your-key-here
uv run uvicorn ai_backend.main:app --reload
```

This starts the backend at <http://localhost:8000>.

**Frontend** (requires [Node.js](https://nodejs.org/)):

```shell
cd frontend
npm install
npm run dev
```

This starts the frontend at <http://localhost:5173>, which talks to the backend at
`http://localhost:8000` by default.

## How the AI call works

The core of this project is `backend/src/ai_backend/ai_client.py`. It is a single function,
`say_hi()`, that sends one prompt to Gemini and returns the text of the reply — no retries, no
fallback providers, no chaining multiple AI calls together. This keeps it easy to read and
adapt: swap out the prompt, add your own inputs, or connect it to a different part of your app.

## Backend tooling

The backend uses the same "batteries included" tooling conventions as the original
python-blueprint template:

- [uv](https://docs.astral.sh/uv/) for dependency management
- [pytest](https://docs.pytest.org/) for tests (`uv run pytest`)
- [ruff](https://docs.astral.sh/ruff/) for linting (`uv run ruff check .`)
- [mypy](https://mypy-lang.org/) for type checking (`uv run mypy .`)

## License

See [LICENSE.txt](./LICENSE.txt).
