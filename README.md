# Human-Centred Dispatch Orchestrator

Assigns field technicians to jobs by skill, distance and fatigue, predicts no-shows and how long a job will take, and keeps technicians working when they lose signal.

**Stack:** Django REST, FastAPI, scikit-learn, Celery, Redis, PostgreSQL, React (Vite), Leaflet, Docker, GitHub Actions

## The problem

Dispatchers juggle technicians, skills, travel and shift limits by hand. Every missed appointment or overrun job pushes the rest of the day back.

## What it does

- **Auto-assignment.** Scores technicians on skills, distance (haversine) and fatigue, and shows the dispatcher the reasons for each choice (`backend/core/auto_assign.py`, `backend/core/utils/fatigue.py`).
- **Route order.** Orders each technician's jobs for the day (`backend/core/route_optimizer.py`, `backend/core/itinerary.py`).
- **Offline technician app.** A PWA that queues updates in IndexedDB and syncs when the signal returns (`frontend/src/tech/`).
- **Dashboards.** SLA tracking, technician workload and analytics, with maps and charts.
- **Predictions.** No-show and job-duration predictions shown on each job.

## How the machine learning works

A separate **FastAPI model service** (`backend/ml_service/`) runs two scikit-learn random-forest models. One predicts whether a booking will be a no-show; the other predicts how long a job will take.

- **The model is advice, not a dependency.** Django calls the service with a fixed rollout percentage (`ML_ROLLOUT_PCT`), and falls back to rules when the service is down. A broken model makes predictions worse; it never stops dispatch.
- **Cached predictions.** Each job's prediction is cached in Redis, so the service stays cheap and fast under load.
- **Model lifecycle.** `backend/ml/train.py` trains a model, `promote_model.sh` puts a new version live, and `backend/ml/monitoring/` writes a weekly report comparing predictions with what happened. CI workflows train the models and smoke-test the service.
- **Training data.** The models are trained on **generated data** (`backend/ml/seed_generator.py`) until a pilot provides real records. More detail is in [docs/ml_playbook.md](docs/ml_playbook.md) and [backend/ml/retraining_policy.md](backend/ml/retraining_policy.md).

## Run it

Needs Docker Desktop and Node 18 or newer.

```bash
git clone https://github.com/TadiKev/Human-Centred-Dispatch-Orchestrator.git
cd Human-Centred-Dispatch-Orchestrator

# Back end, worker, model service, Postgres and Redis
docker compose up --build db redis backend celery_worker ml_service

# Demo data: skills, technicians, jobs and assignments
docker compose exec backend python manage.py seed_demo --jobs 50 --techs 5

# Front end: in Docker...
docker compose up --build frontend
# ...or locally, in a second terminal
cd frontend && npm install && npm run dev
```

- **Web app:** http://localhost:5173 (calls to `/api` are forwarded to Django)
- **API:** http://localhost:8000
- **Model service:** http://localhost:8001

Demo users created by `seed_demo` use the password `pass1234`. Change the database password and `DJANGO_SECRET_KEY` before running this anywhere but your own machine.

## Tests

```bash
docker compose exec backend pytest
```

## Author

Kelvin Machaka, [portfolio](https://kelvin-portfolio-lac.vercel.app) · [LinkedIn](https://www.linkedin.com/in/kelvin-machaka-571248303/)
