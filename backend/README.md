# Solo Leveling Habit Planner - Backend

This folder contains a small FastAPI backend using SQLAlchemy and MySQL (mysql-connector).

Features:
- SQLAlchemy models and Pydantic schemas
- CRUD routes for `habits`, `completed_quests`, and `players`
- Auto-creates tables at startup (development only)
- Serves static files from `backend/frontend_static/` if present

Quick start (inside this `backend/` folder):

1. Create a virtual environment and install dependencies:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Provide database credentials via environment variables or a `.env` file.
   Copy `.env.example` to `.env` and edit if needed.

3. Run the app:

```bash
uvicorn main:app --reload --port 3000
```

The API will be available at `http://localhost:3000/api/`.

Notes:
- The repository provided MySQL credentials are included in `.env.example` but the host value had a small typo which was corrected to `localhost`.
- In production, use a proper migration tool (e.g., Alembic) instead of `create_all()`.
