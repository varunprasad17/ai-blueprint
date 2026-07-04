from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest

from ai_backend import ai_client


@pytest.mark.asyncio
async def test_say_hi_returns_gemini_text(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")

    fake_response = SimpleNamespace(text="Hello there!")
    fake_models = SimpleNamespace(generate_content=AsyncMock(return_value=fake_response))
    fake_client = SimpleNamespace(aio=SimpleNamespace(models=fake_models))

    with patch.object(ai_client.genai, "Client", return_value=fake_client):
        result = await ai_client.say_hi()

    assert result == "Hello there!"
    fake_models.generate_content.assert_awaited_once()
