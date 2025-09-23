from sqlalchemy.orm import Session
from . import models, schemas
from datetime import datetime


def get_habit(db: Session, habit_id: str):
    return db.query(models.Habit).filter(models.Habit.id == habit_id).first()


def get_habits(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Habit).offset(skip).limit(limit).all()


def create_habit(db: Session, habit: schemas.HabitCreate):
    db_habit = models.Habit(
        id=str(int(datetime.utcnow().timestamp() * 1000)),
        name=habit.name,
        description=habit.description,
        difficulty=habit.difficulty,
        xp_reward=habit.xp_reward,
        category=habit.category,
    )
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    return db_habit


def update_habit(db: Session, habit_id: str, habit_update: schemas.HabitUpdate):
    db_habit = get_habit(db, habit_id)
    if not db_habit:
        return None
    for var, value in vars(habit_update).items():
        if value is not None:
            setattr(db_habit, var, value)
    db.commit()
    db.refresh(db_habit)
    return db_habit


def delete_habit(db: Session, habit_id: str):
    db_habit = get_habit(db, habit_id)
    if not db_habit:
        return False
    db.delete(db_habit)
    db.commit()
    return True


def create_completed_quest(db: Session, c: schemas.CompletedQuestCreate):
    db_c = models.CompletedQuest(
        habit_id=c.habit_id,
        name=c.name,
        difficulty=c.difficulty,
        xp_earned=c.xp_earned,
        category=c.category,
    )
    db.add(db_c)
    db.commit()
    db.refresh(db_c)
    return db_c


def get_completed_quests(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.CompletedQuest).order_by(models.CompletedQuest.completed_at.desc()).offset(skip).limit(limit).all()


def delete_completed_quest(db: Session, completed_id: int):
    db_c = db.query(models.CompletedQuest).filter(models.CompletedQuest.id == completed_id).first()
    if not db_c:
        return False
    db.delete(db_c)
    db.commit()
    return True


def create_player(db: Session, p: schemas.PlayerCreate):
    db_p = models.Player(name=p.name)
    db.add(db_p)
    db.commit()
    db.refresh(db_p)
    return db_p


def get_player_by_name(db: Session, name: str):
    return db.query(models.Player).filter(models.Player.name == name).first()


def update_player(db: Session, player_id: int, player_update: dict):
    db_p = db.query(models.Player).filter(models.Player.id == player_id).first()
    if not db_p:
        return None
    for key, value in player_update.items():
        if value is not None and hasattr(db_p, key):
            setattr(db_p, key, value)
    db.commit()
    db.refresh(db_p)
    return db_p
