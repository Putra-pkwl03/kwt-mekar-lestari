import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db_models import Base, SoilProfile

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

if DATABASE_URL:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
else:
    engine = None
    SessionLocal = None


def initialize_database() -> None:
    if engine is not None:
        Base.metadata.create_all(bind=engine)
        with SessionLocal.begin() as session:
            if session.get(SoilProfile, 1) is None:
                session.add(SoilProfile(id=1))