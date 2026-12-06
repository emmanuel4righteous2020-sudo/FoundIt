
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Connect to our SQLite database
DATABASE_URL = "sqlite:///./foundit.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()
