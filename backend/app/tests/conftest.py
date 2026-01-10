"""Pytest configuration and fixtures for testing."""

import pytest
import os
import tempfile
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from fastapi.testclient import TestClient

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.models.database import Agent, AgentTemplate, AgentActivation


@pytest.fixture(scope="function")
def db():
    """Create a fresh database for each test using a temp file."""
    # Create a temporary file for the SQLite database
    fd, db_path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    
    # Create engine with file-based SQLite
    SQLALCHEMY_DATABASE_URL = f"sqlite:///{db_path}"
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = TestingSessionLocal()
    
    yield session
    
    # Cleanup
    session.close()
    engine.dispose()
    os.unlink(db_path)


@pytest.fixture(scope="function")
def client(db: Session):
    """Create test client with dependency override."""
    def override_get_db():
        try:
            yield db
        finally:
            pass
    
    app.dependency_overrides[get_db] = override_get_db
    
    test_client = TestClient(app)
    yield test_client
    
    app.dependency_overrides.clear()


