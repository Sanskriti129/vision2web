# Vision2Web Studio

An AI website builder. A React/TypeScript/Vite frontend talks to a Python/FastAPI backend that uses Google Gemini to:

- **Text to website** – describe a site and get a complete, standalone HTML page.
- **Screenshot to website** – upload a PNG/JPG/WebP screenshot (max 5 MB) and get an HTML recreation.
- **AI website editing** – describe a change; the AI applies small, targeted replacements to the existing HTML. The last edit can be undone.

Results render in a sandboxed live preview (desktop/mobile), and the HTML can be viewed, edited, copied or downloaded.

## Prerequisites
- Python 3.11–3.13
- Node.js 22 LTS (or a newer LTS)
- A Google Gemini API key – get one at https://aistudio.google.com/apikey

## 1. Configure the backend
```powershell
cd backend
copy .env.example .env
```
Open `backend/.env` and set:

| Variable     | Meaning                                         |
|--------------|-------------------------------------------------|
| `AI_API_KEY` | Your Gemini API key (required)                  |
| `AI_MODEL`   | Main Gemini model, e.g. `gemini-3.8-flash`      |
| `AI_FALLBACK_MODELS` | Optional. Comma-separated models to try when the main one is busy (default: `gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite`) |

`.env` is listed in `.gitignore` – never commit or share it.

## 2. Run the backend (terminal 1)
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```
Open http://127.0.0.1:8000/health – you should see `"status": "ok"` and `"ai_configured": true`.

## 3. Run the frontend (terminal 2)
```powershell
cd frontend
npm install
npm run dev
```
Open http://127.0.0.1:5173.

## API
| Method | Path                   | Body                                   |
|--------|------------------------|----------------------------------------|
| GET    | `/health`              | –                                      |
| POST   | `/generate`            | JSON `{ "prompt": "..." }`             |
| POST   | `/generate-from-image` | form-data `file`, optional `prompt`    |
| POST   | `/edit-website`        | JSON `{ "html": "...", "instruction": "..." }` |
| POST   | `/upload`              | form-data `file` (validation only)     |

## Troubleshooting
- **`py` not recognized** – use `python -m venv .venv` instead.
- **`No Python at ...` when running the venv** – the `.venv` was created on another machine. Delete the `backend/.venv` folder and recreate it with the commands above.
- **`ModuleNotFoundError`** – re-run `pip install -r requirements.txt` inside the venv.
- **"AI API key is not configured"** – check `backend/.env` exists and `AI_API_KEY` is set, then restart uvicorn.
- **"Backend cannot be reached"** in the browser – make sure terminal 1 is still running on port 8000.
- **"Gemini is overloaded right now" / 503 UNAVAILABLE**: Google's servers are busy. Each model is retried briefly, then the backend falls back to the next model in `AI_FALLBACK_MODELS`; the response notes which model was used. If all of them are busy, wait a minute and try again.
- **"Gemini rate limit or quota reached" / 429**: you hit your key's free-tier limits. Wait, or check your quota in Google AI Studio.
- **"AI could not generate complete HTML"** – the model ran out of output space; try a shorter, simpler prompt.

The preview iframe uses `sandbox="allow-scripts"`. It is a basic preview, not a hardened sandbox for untrusted code.
