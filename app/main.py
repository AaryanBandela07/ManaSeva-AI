from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, field_validator, ConfigDict
from pathlib import Path
import sqlite3
import uuid
import re

# ==========================================
# PROJECT PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "app" / "static"
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "manaseva.db"

DATA_DIR.mkdir(parents=True, exist_ok=True)

# ==========================================
# APPLICATION
# ==========================================

app = FastAPI(
    title="ManaSeva AI",
    description="Voice-first civic complaint assistant",
    version="2.1.0"
)

# ==========================================
# DATABASE
# ==========================================

def get_connection():
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS complaints (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tracking_id TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                description TEXT NOT NULL,
                location TEXT NOT NULL,
                duration TEXT,
                status TEXT DEFAULT 'Registered',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)


initialize_database()

# ==========================================
# VALIDATION
# ==========================================

ALLOWED_CATEGORIES = {
    "Water Supply",
    "Electricity",
    "Roads",
    "Garbage and Sanitation",
    "Drainage",
    "Streetlights",
    "Pension",
    "Ration Card",
    "Other"
}


def clean_text(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def has_meaningful_letters(value: str) -> bool:
    return sum(character.isalpha() for character in value) >= 2


class Complaint(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str
    category: str
    description: str
    location: str
    duration: str = "Not specified"

    @field_validator("name", "description", "location", "duration")
    @classmethod
    def validate_text_fields(cls, value, info):
        value = clean_text(value)

        if info.field_name == "duration" and not value:
            return "Not specified"

        if not value:
            raise ValueError(f"{info.field_name} cannot be empty")

        if not has_meaningful_letters(value):
            raise ValueError(
                f"{info.field_name} must contain meaningful words"
            )

        limits = {
            "name": 100,
            "description": 2000,
            "location": 200,
            "duration": 100
        }

        if len(value) > limits[info.field_name]:
            raise ValueError(f"{info.field_name} is too long")

        return value

    @field_validator("category")
    @classmethod
    def validate_category(cls, value):
        value = clean_text(value)

        if value not in ALLOWED_CATEGORIES:
            raise ValueError("Please select a valid complaint category")

        return value


# ==========================================
# FRONTEND
# ==========================================

app.mount(
    "/static",
    StaticFiles(directory=str(STATIC_DIR)),
    name="static"
)


@app.get("/")
def home():
    return FileResponse(STATIC_DIR / "index.html")


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/api/health")
def health_check():
    return {
        "message": "ManaSeva AI backend is running!",
        "status": "healthy",
        "version": "2.1.0"
    }


# ==========================================
# REGISTER COMPLAINT
# ==========================================

@app.post("/api/complaints")
def register_complaint(complaint: Complaint):
    tracking_id = "MS-" + uuid.uuid4().hex[:8].upper()

    try:
        with get_connection() as connection:
            connection.execute("""
                INSERT INTO complaints (
                    tracking_id,
                    name,
                    category,
                    description,
                    location,
                    duration
                )
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                tracking_id,
                complaint.name,
                complaint.category,
                complaint.description,
                complaint.location,
                complaint.duration
            ))

        return {
            "success": True,
            "message": "Complaint saved in the ManaSeva AI prototype",
            "tracking_id": tracking_id,
            "status": "Registered",
            "demo": True,
            "government_submission": False
        }

    except sqlite3.Error as error:
        print("Database error:", error)
        raise HTTPException(
            status_code=500,
            detail="Unable to save complaint"
        )


# ==========================================
# GET ALL COMPLAINTS
# ==========================================

@app.get("/api/complaints")
def get_complaints():
    with get_connection() as connection:
        rows = connection.execute("""
            SELECT * FROM complaints
            ORDER BY created_at DESC, id DESC
        """).fetchall()

    return [dict(row) for row in rows]


# ==========================================
# TRACK COMPLAINT
# ==========================================

@app.get("/api/complaints/{tracking_id}")
def track_complaint(tracking_id: str):
    tracking_id = tracking_id.strip().upper()

    with get_connection() as connection:
        row = connection.execute("""
            SELECT * FROM complaints
            WHERE tracking_id = ?
        """, (tracking_id,)).fetchone()

    if row is None:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found. Please check your tracking ID."
        )

    return {
        **dict(row),
        "demo": True,
        "government_submission": False
    }