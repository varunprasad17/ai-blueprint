import { useState } from "react";

// The address of the backend server. In development this defaults to the
// FastAPI server running on localhost:8000. When running via Docker Compose,
// this is set to the backend service's address instead (see docker-compose.yml).
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

/**
 * The three possible states the UI can be in while talking to the AI:
 *   - "idle":    nothing has happened yet, waiting for the user to click the button
 *   - "loading": we sent the request and are waiting for the AI's reply
 *   - "done":    we got a reply (or an error) back and are showing it
 */
type Status = "idle" | "loading" | "done";

export default function App() {
  // The AI's reply text, once we have it.
  const [message, setMessage] = useState<string | null>(null);
  // An error message, if the request failed.
  const [error, setError] = useState<string | null>(null);
  // What state the app is currently in (see the Status type above).
  const [status, setStatus] = useState<Status>("idle");

  /**
   * Called when the user clicks the "Say hi to AI" button.
   * Sends a request to the backend, which forwards it to Gemini and returns
   * the AI's reply.
   */
  async function handleSayHi() {
    setStatus("loading");
    setError(null);
    setMessage(null);

    try {
      const response = await fetch(`${BACKEND_URL}/api/say-hi`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(`Backend returned an error (status ${response.status})`);
      }

      const data: { message: string } = await response.json();
      setMessage(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setStatus("done");
    }
  }

  return (
    <main className="page">
      <h1>AI Engineer Blueprint</h1>
      <p className="subtitle">
        Click the button below. The click goes: React → FastAPI → Gemini → back to React.
      </p>

      <button onClick={handleSayHi} disabled={status === "loading"}>
        {status === "loading" ? "Thinking…" : "Say hi to AI"}
      </button>

      {status === "loading" && <p className="status">Waiting for the AI to reply...</p>}

      {message && <p className="result">{message}</p>}

      {error && <p className="error">Error: {error}</p>}
    </main>
  );
}
