# HyperVista

HyperVista is a full-stack, research-grade interactive multivariable calculus visualization platform with real-time symbolic and numerical analysis.

## Tech stack

- **Backend:** FastAPI, NumPy, SciPy, SymPy
- **Frontend:** React + TypeScript, Tailwind CSS, Three.js, React Three Fiber, Framer Motion
- **Visualization:** Plotly, WebGL/Three shaders and lighting

## Project structure

```text
MC_project/
├── backend/
│   ├── app/
│   │   ├── api/router.py
│   │   ├── core/settings.py
│   │   ├── schemas/math.py
│   │   └── services/
│   │       ├── parser.py
│   │       ├── symbolic.py
│   │       ├── numerical.py
│   │       ├── presets.py
│   │       └── scene_store.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/client.ts
│   │   ├── store/useHyperVistaStore.ts
│   │   ├── components/
│   │   │   ├── landing/
│   │   │   ├── background/
│   │   │   ├── layout/
│   │   │   ├── loading/
│   │   │   └── visuals/
│   │   ├── types/math.ts
│   │   └── App.tsx
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

## Features implemented

1. Real-time multivariable function visualizer (3D surface, mesh density, wireframe, opacity, orbit controls)
2. Tangent plane generator (click-to-sample point, partial derivatives, plane equation)
3. Gradient flow simulator (ascent/descent paths, vector arrows, trails)
4. Critical point analyzer (gradient, Hessian classification: minima/maxima/saddles)
5. Vector field engine (arrows, streamlines, divergence, curl, intensity map)
6. Coordinate transformation lab (Cartesian/Polar/Cylindrical/Spherical with interpolation)
7. Double/triple integral visualizer (Riemann approximation, layered slice data, symbolic exact attempt)
8. Parameter animation system (auto-detected symbols like `a`, `b`, ... mapped to UI sliders)
9. Formula engine (LaTeX rendering + symbolic gradient/Hessian pipeline)
10. Presets gallery and scene save/load
11. Export screenshot and exported graph/analysis JSON data
12. Premium scientific UX layer:
   - cinematic loading + procedural atmospheric background system
   - collapsible/focus workstation layout presets
   - advanced glassmorphism + neon diffusion design system
   - spring/inertia microinteractions across controls and panels
   - enhanced cinematic viewport lighting, particles, reflective ground, and damped camera feel

## Security and parser hardening

- Restricted symbol/function parser
- Blocklist for unsafe tokens and code-like constructs
- Character-level allowlist
- Server-side validation errors returned as HTTP 422 with clear details

## Backend setup

Use Python **3.12 or 3.13** (recommended).

```bash
cd backend
python3.13 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs:
- Swagger UI: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/openapi.json`

## Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend URL: `http://localhost:5180`

## Core API endpoints

- `GET /health`
- `GET /api/v1/presets`
- `POST /api/v1/equation/validate`
- `POST /api/v1/surface/mesh`
- `POST /api/v1/surface/tangent-plane`
- `POST /api/v1/surface/gradient-flow`
- `POST /api/v1/surface/critical-points`
- `POST /api/v1/vector-field/analyze`
- `POST /api/v1/coordinates/transform`
- `POST /api/v1/integrals/double`
- `POST /api/v1/integrals/triple`
- `POST /api/v1/formula/analyze`
- `GET /api/v1/scenes`
- `POST /api/v1/scenes`
- `GET /api/v1/scenes/{scene_name}`

## Deployment

### Docker Compose

```bash
docker compose up --build
```

- Frontend: `http://localhost:5180`
- Backend: `http://localhost:8000`

### Production notes

1. Put backend behind a reverse proxy (Nginx/Traefik) with TLS.
2. Configure CORS in `backend/app/core/settings.py` for your production frontend origin.
3. Use persistent storage for scene data (`backend/app/data/scenes.json`).
4. Consider splitting heavy frontend bundles (Plotly/Three) with route-based lazy loading for lower TTI.
