from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime, func, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.types import SmallInteger
from .database import Base
import enum


class DifficultyEnum(enum.Enum):
    E = "E"
    D = "D"
    C = "C"
    B = "B"
    A = "A"
    S = "S"


class CategoryEnum(enum.Enum):
    strength = "strength"
    intelligence = "intelligence"
    agility = "agility"
    vitality = "vitality"


class Player(Base):
    """Represents a player/user in the system."""
    __tablename__ = "players"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(128), unique=True, nullable=False)
    level = Column(Integer, default=1)
    xp = Column(Integer, default=0)
    strength = Column(Integer, default=1)
    intelligence = Column(Integer, default=1)
    agility = Column(Integer, default=1)
    vitality = Column(Integer, default=1)


class Habit(Base):
    """Habit/daily quest model inferred from frontend `Habit` interface."""
    __tablename__ = "habits"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(256), nullable=False)
    description = Column(String(1024), nullable=True)
    difficulty = Column(Enum(DifficultyEnum), nullable=False, default=DifficultyEnum.D)
    streak = Column(Integer, default=0)
    completed_today = Column(Boolean, default=False)
    xp_reward = Column(Integer, default=10)
    category = Column(Enum(CategoryEnum), nullable=False)


class CompletedQuest(Base):
    """Completed quests history."""
    __tablename__ = "completed_quests"

    id = Column(Integer, primary_key=True, index=True)
    habit_id = Column(String(50), ForeignKey("habits.id"), nullable=False)
    name = Column(String(256), nullable=False)
    difficulty = Column(Enum(DifficultyEnum), nullable=False)
    xp_earned = Column(Integer, nullable=False)
    completed_at = Column(DateTime(timezone=True), server_default=func.now())
    category = Column(Enum(CategoryEnum), nullable=False)

    habit = relationship("Habit", backref="completions")
