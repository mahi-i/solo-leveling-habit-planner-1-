from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os
from dotenv import load_dotenv
import logging
from sqlalchemy.exc import SQLAlchemyError

# Load environment variables from .env if present
load_dotenv()

# Read connection parameters from environment variables with provided defaults
DB_USER = os.getenv("DB_USER", "root")
DB_PASS = os.getenv("DB_PASS", "smvsch")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "habit_planner")

# SQLAlchemy connection string using mysql+mysqlconnector
MYSQL_DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"mysql+mysqlconnector://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}",
)

# We'll attempt to use MySQL first; if it's unavailable we'll fall back to a
# local SQLite database so the backend remains usable for development and
# testing without requiring a running MySQL server.
def _create_engine_with_fallback():
    # Try MySQL
    try:
        engine = create_engine(MYSQL_DATABASE_URL, echo=False, future=True)
        # Try a quick connection to verify reachability
        with engine.connect() as conn:
            pass
        logging.info("Connected to MySQL at %s", MYSQL_DATABASE_URL)
        return engine
    except SQLAlchemyError as e:
        logging.warning("Could not connect to MySQL (%s). Falling back to SQLite. Error: %s", MYSQL_DATABASE_URL, e)
        # Fallback to SQLite file in the backend directory
        base_dir = os.path.dirname(__file__)
        sqlite_url = f"sqlite:///{os.path.join(base_dir, 'dev.db')}"
        engine = create_engine(sqlite_url, echo=False, future=True)
        return engine


# Create engine (MySQL preferred, SQLite fallback)
engine = _create_engine_with_fallback()

# Create a configured "Session" class
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)

# Base class for models
Base = declarative_base()


def get_db():
    """Yield a database session. Use as a dependency in FastAPI routes."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
