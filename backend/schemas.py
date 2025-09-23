from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class Difficulty(str, Enum):
    E = "E"
    D = "D"
    C = "C"
    B = "B"
    A = "A"
    S = "S"


class Category(str, Enum):
    strength = "strength"
    intelligence = "intelligence"
    agility = "agility"
    vitality = "vitality"


class HabitBase(BaseModel):
    name: str = Field(..., max_length=256)
    description: Optional[str] = Field(None, max_length=1024)
    difficulty: Difficulty = Difficulty.D
    category: Category
    xp_reward: int = 10


class HabitCreate(HabitBase):
    pass


class HabitUpdate(BaseModel):
    name: Optional[str]
    description: Optional[str]
    difficulty: Optional[Difficulty]
    category: Optional[Category]
    xp_reward: Optional[int]
    streak: Optional[int]
    completed_today: Optional[bool]


class HabitOut(HabitBase):
    id: str
    streak: int
    completed_today: bool

    class Config:
        orm_mode = True


class CompletedQuestCreate(BaseModel):
    habit_id: str
    name: str
    difficulty: Difficulty
    xp_earned: int
    category: Category


class CompletedQuestOut(BaseModel):
    id: int
    habit_id: str
    name: str
    difficulty: Difficulty
    xp_earned: int
    completed_at: datetime
    category: Category

    class Config:
        orm_mode = True


class PlayerCreate(BaseModel):
    name: str


class PlayerOut(BaseModel):
    id: int
    name: str
    level: int
    xp: int
    strength: int
    intelligence: int
    agility: int
    vitality: int

    class Config:
        orm_mode = True


class PlayerUpdate(BaseModel):
    level: Optional[int] = None
    xp: Optional[int] = None
    strength: Optional[int] = None
    intelligence: Optional[int] = None
    agility: Optional[int] = None
    vitality: Optional[int] = None

