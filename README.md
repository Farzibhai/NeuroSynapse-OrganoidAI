# NeuroSynapse — OrganoidAI

A responsive hackathon prototype for organoid research workflows. The interface follows the supplied dark teal research-dashboard reference and groups the workspace into six categories:

1. Dashboard
2. Image Analysis
3. Morphology Lab
4. MEA Analytics
5. Drug Comparison
6. AI Research Hub (workflow + report generation)

## Features

- Responsive desktop/mobile navigation and six interactive sections.
- Local microscopy image preview with drag-and-drop upload.
- Demonstration segmentation interaction (does not run a trained model).
- Searchable/filterable morphology table and downloadable CSV.
- Selectable MEA channel and waveform window.
- Interactive side-by-side treatment comparison chart.
- Workflow checklist, progress indicator, reset and downloadable demo report.
- Optional Python FastAPI scaffold exposing health, summary and morphology demo endpoints.

## Tech stack

- Frontend: React 18, JavaScript, Vite
- Styling: CSS
- Charts: Recharts
- Icons: Lucide React
- Optional API: Python 3.10+, FastAPI, Uvicorn

## Run the frontend

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

Create a production build:

```bash
npm run build
npm run preview
```

## Run the optional Python API

In a second terminal, from the project root:

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Check `http://localhost:8000/api/health` and API docs at `http://localhost:8000/docs`.

## GitHub repository setup

1. Create or sign in to a GitHub account.
2. Click **New repository** at https://github.com/new.
3. Name it `neurosynapse-organoidai` and choose Public if the hackathon requires a public submission.
4. Do not initialize it with a README (this project already includes one).
5. In a terminal opened inside this folder, run:

```bash
git init
git add .
git commit -m "Initial NeuroSynapse OrganoidAI prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/neurosynapse-organoidai.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. Your repository URL will be:

`https://github.com/YOUR-USERNAME/neurosynapse-organoidai`

## Optional deployment

You can deploy the frontend using Vercel or Netlify by importing the GitHub repository. Set the build command to `npm run build` and output directory to `dist`.

## Important scientific limitations

This is a hackathon UI prototype, not a validated scientific instrument. The charts, morphology values, MEA waveform and drug-comparison scores are synthetic illustrative data. Image upload currently previews the selected image locally; the segmentation button only demonstrates a UI state. The AI workflow is a checklist, not an AI model. The Python API returns clearly labelled demo values. No real segmentation, spike/burst analysis, drug-effect inference, clinical interpretation, secure persistence or experimental report validation is implemented. Connect validated models and reviewed backend services before using real research data or making scientific claims.
