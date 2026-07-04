"""Minimal Gemini client — a single call, no fallback chains or retries."""

import os
import random

from google import genai as genai
from google.genai import types


def _client() -> genai.Client:
    api_key = os.environ["GEMINI_API_KEY"]
    return genai.Client(api_key=api_key)


async def say_hi(
    prompt: str = "Say a short, friendly hello to the user in one or two sentences.",
    model: str = "gemini-3.1-flash-lite",
    seed: int | None = None,
) -> str:
    """Ask Gemini for a short friendly greeting.

    seed: optional fixed seed. Gemini isn't fully deterministic even with a
    seed set, but reusing the same seed makes outputs much more consistent
    across calls (useful for testing/reproducing a specific reply). If not
    given, a fresh random seed is generated for every call.
    """
    if seed is None:
        seed = random.randint(0, 2**31 - 1)

    client = _client()
    response = await client.aio.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(seed=seed),
    )
    return response.text or ""
