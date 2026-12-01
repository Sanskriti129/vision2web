# Vision2Web Studio

**Imagine it. Build it. Refine it.** Vision2Web is an AI website studio. Describe a website or upload a screenshot of a design, and it generates a complete, responsive HTML page that you can preview, refine in plain English, and download.

A React + TypeScript (Vite) frontend talks to a Python FastAPI backend, which uses Google Gemini to:

- **Text → Website:** describe a site and get a complete, standalone HTML page.
- **Screenshot → Website:** upload a PNG/JPG/WebP screenshot (max 5 MB) and get an HTML recreation.
- **AI → Edit:** describe a change; the AI applies small, targeted replacements to the existing HTML. The last edit can be undone.

Results render in a sandboxed live preview (desktop and mobile), and the HTML can be viewed, edited, copied or downloaded.

![Vision2Web studio](docs/screenshots/studio.jpg)

## Screenshots

### Text → Website
The built-in "Coffee Shop" example prompt generated this complete site, shown in the desktop and mobile previews.

![Generated coffee shop website in desktop and mobile preview](docs/screenshots/text-to-website.jpg)

### AI → Edit
*"Change the main heading colour to deep red and keep everything else the same."* Only the heading changes; the rest of the page is untouched.

![Hero section before and after the AI edit](docs/screenshots/ai-edit.jpg)

### Screenshot → Website
Left: the uploaded design screenshot. Right: the website Vision2Web generated from it.

![Input screenshot next to the generated website](docs/screenshots/screenshot-to-website.jpg)

### Source Code Studio
View, copy or edit the generated HTML.

![Source Code Studio showing generated HTML](docs/screenshots/source-code-studio.jpg)

## How it works

![Vision2Web pipeline](docs/screenshots/pipeline.png)

1. **Input:** a text prompt, a screenshot, or an edit instruction.
2. **Validate:** the backend checks prompt length, image type and size, and that the image file is genuine (verified with Pillow).
3. **Generate:** Gemini receives a task-specific prompt: a system prompt with strict HTML rules, a multimodal prompt for screenshots, or a JSON edit prompt.
4. **Check:** the reliability layer cleans the output, confirms it is a complete HTML document, and retries once with a "shorter, complete page" instruction if it is not.
5. **Edit safely:** AI edits come back as a JSON list of `{old, new}` replacements. Each one must match exactly one place in the page, edits may not overlap, and the result is validated again. If any check fails, the page is left unchanged.
6. **Stay available:** if a Gemini model is overloaded (503) or rate limited (429), the call is retried, then falls back to the next model in `AI_FALLBACK_MODELS`.

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Backend | Python, FastAPI, Uvicorn, Pydantic, Pillow, python-dotenv |
| Model | Google Gemini (pretrained, via the `google-genai` SDK) |

## Prerequisites
- Python 3.11–3.13
- Node.js 22 LTS (or a newer LTS)
- A Google Gemini API key: get one at https://aistudio.google.com/apikey

## 1. Configure the backend
```powershell
cd backend
copy .env.example .env
```
Open `backend/.env` and set:

| Variable | Meaning |
|---|---|
| `AI_API_KEY` | Your Gemini API key (required) |
| `AI_MODEL` | Main Gemini model, e.g. `gemini-3.8-flash` |
| `AI_FALLBACK_MODELS` | Optional. Comma-separated models to try when the main one is busy (default: `gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite`) |

`.env` is listed in `.gitignore`. Never commit or share it.

## 2. Run the backend (terminal 1)
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```
Open http://127.0.0.1:8000/health. You should see `"status": "ok"` and `"ai_configured": true`.

## 3. Run the frontend (terminal 2)
```powershell
cd frontend
npm install
npm run dev
```
Open http://127.0.0.1:5173.

## API
| Method | Path | Body |
|---|---|---|
| GET | `/health` | none |
| POST | `/generate` | JSON `{ "prompt": "..." }` |
| POST | `/generate-from-image` | form-data `file`, optional `prompt` |
| POST | `/edit-website` | JSON `{ "html": "...", "instruction": "..." }` |
| POST | `/upload` | form-data `file` (validation only) |

## Troubleshooting
- **`py` not recognized:** use `python -m venv .venv` instead.
- **`No Python at ...` when running the venv:** the `.venv` was created on another machine. Delete the `backend/.venv` folder and recreate it with the commands above.
- **`ModuleNotFoundError`:** re-run `pip install -r requirements.txt` inside the venv.
- **"AI API key is not configured":** check that `backend/.env` exists and `AI_API_KEY` is set, then restart uvicorn.
- **"Backend cannot be reached"** in the browser: make sure terminal 1 is still running on port 8000.
- **"Gemini is overloaded right now" / 503 UNAVAILABLE:** Google's servers are busy. Each model is retried briefly, then the backend falls back to the next model in `AI_FALLBACK_MODELS`; the response notes which model was used. If all of them are busy, wait a minute and try again.
- **"Gemini rate limit or quota reached" / 429:** you hit your key's free-tier limits. Wait, or check your quota in Google AI Studio.
- **"AI could not generate complete HTML":** the model ran out of output space; try a shorter, simpler prompt.

The preview iframe uses `sandbox="allow-scripts"`. It is a basic preview, not a hardened sandbox for untrusted code.

## Roadmap
- Save projects and full version history
- Multi-page website generation
- One-click deployment

## Team
Developed for **CS4204 Generative Models and Prompt Engineering**, B.Sc. (Hons.) VII Semester, RV University, by:

- Sanskriti Shrivastava
- Swayam Tarasia
- Vaagdevi Acharya
