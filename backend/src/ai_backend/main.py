from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ai_backend.ai_client import say_hi

app = FastAPI(title="ai-backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class SayHiResponse(BaseModel):
    message: str


@app.post("/api/say-hi")
async def say_hi_endpoint() -> SayHiResponse:
    try:
        message = await say_hi()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e
    return SayHiResponse(message=message)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
