"""FastAPI application exposing CRUD endpoints for Habits, CompletedQuests and Players.

Run with:
    uvicorn main:app --reload --port 3000

This file also auto-creates DB tables on startup and serves a static frontend folder at '/'.
"""
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from . import models, schemas, crud
from .database import engine, Base, get_db
import os
import logging
from sqlalchemy.exc import SQLAlchemyError

app = FastAPI(title="Solo Leveling Habit Planner - Backend")

# Allow the frontend dev server (and optionally other origins) to talk to this
# API from the browser. In development we whitelist localhost:3000. In
# production, replace with your real frontend origin or tighten rules.
app.add_middleware(
    CORSMiddleware,
    # Allow any localhost origin (any port) during development. In
    # production, replace with a strict origin list.
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    """Create database tables automatically on startup.

    Note: In production, prefer Alembic for migrations. Auto-creating tables
    is OK for development and demos.
    """
    try:
        Base.metadata.create_all(bind=engine)
    except SQLAlchemyError as e:
        # If the database is not available (e.g. MySQL not running), log a warning
        # and allow the app to start. API endpoints that touch the DB will still
        # raise errors until the DB becomes available.
        logging.warning("Database tables could not be created at startup: %s", e)


# Mount a static directory for a built frontend (optional). Place your built
# frontend export into backend/frontend_static/ to serve the website from the same port.
frontend_dir = os.path.join(os.path.dirname(__file__), "frontend_static")
if os.path.isdir(frontend_dir):
    app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")


# --- Habit routes ---


@app.post("/api/habits/", response_model=schemas.HabitOut)
def create_habit(habit_in: schemas.HabitCreate, db: Session = Depends(get_db)):
    """Create a new habit."""
    habit = crud.create_habit(db, habit_in)
    return habit


@app.get("/api/habits/", response_model=list[schemas.HabitOut])
def list_habits(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_habits(db, skip=skip, limit=limit)


@app.get("/api/habits/{habit_id}", response_model=schemas.HabitOut)
def get_habit(habit_id: str, db: Session = Depends(get_db)):
    habit = crud.get_habit(db, habit_id)
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    return habit


@app.put("/api/habits/{habit_id}", response_model=schemas.HabitOut)
def update_habit(habit_id: str, habit_in: schemas.HabitUpdate, db: Session = Depends(get_db)):
    habit = crud.update_habit(db, habit_id, habit_in)
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    return habit


@app.delete("/api/habits/{habit_id}")
def delete_habit(habit_id: str, db: Session = Depends(get_db)):
    success = crud.delete_habit(db, habit_id)
    if not success:
        raise HTTPException(status_code=404, detail="Habit not found")
    return {"ok": True}


# --- Completed Quests routes ---


@app.post("/api/completed-quests/", response_model=schemas.CompletedQuestOut)
def create_completed_quest(c: schemas.CompletedQuestCreate, db: Session = Depends(get_db)):
    # ensure habit exists
    if not crud.get_habit(db, c.habit_id):
        raise HTTPException(status_code=404, detail="Related habit not found")
    return crud.create_completed_quest(db, c)


@app.get("/api/completed-quests/", response_model=list[schemas.CompletedQuestOut])
def list_completed_quests(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_completed_quests(db, skip=skip, limit=limit)


@app.delete("/api/completed-quests/{completed_id}")
def delete_completed_quest(completed_id: int, db: Session = Depends(get_db)):
    success = crud.delete_completed_quest(db, completed_id)
    if not success:
        raise HTTPException(status_code=404, detail="Completed quest not found")
    return {"ok": True}


# --- Player routes ---


@app.post("/api/players/", response_model=schemas.PlayerOut)
def create_player(p: schemas.PlayerCreate, db: Session = Depends(get_db)):
    existing = crud.get_player_by_name(db, p.name)
    if existing:
        raise HTTPException(status_code=400, detail="Player already exists")
    return crud.create_player(db, p)


@app.get("/api/players/by-name/{name}", response_model=schemas.PlayerOut)
def get_player(name: str, db: Session = Depends(get_db)):
    player = crud.get_player_by_name(db, name)
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    return player


@app.put("/api/players/{player_id}", response_model=schemas.PlayerOut)
def update_player(player_id: int, p: schemas.PlayerUpdate, db: Session = Depends(get_db)):
    updated = crud.update_player(db, player_id, p.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Player not found")
    return updated
