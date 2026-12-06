
import os
import shutil

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import engine, Base, SessionLocal
import models


app = FastAPI(title="FoundIt API")

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Data required when reporting an item
class ItemCreate(BaseModel):
    name: str
    description: str
    category: str
    location: str
    date_found: str
    contact: str
    image_url: str | None = None


@app.get("/")
def home():
    return {
        "message": "Welcome to FoundIt API!",
        "status": "Running successfully"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/items/")
def report_item(item: ItemCreate, db: Session = Depends(get_db)):
    new_item = models.Item(**item.model_dump())

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return {
        "message": "Item reported successfully!",
        "item": {
            "id": new_item.id,
            "name": new_item.name,
            "location": new_item.location
        }
    }

@app.get("/items/")
def get_items(db: Session = Depends(get_db)):
    items = db.query(models.Item).all()
    return items



@app.post("/upload-image/")
async def upload_image(file: UploadFile = File(...)):

    # Allowed image formats
    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    # Limit image size to 5MB
    contents = await file.read()

    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image must not exceed 5MB"
        )

    # Generate a unique filename
    extension = os.path.splitext(file.filename)[1].lower()

    filename = f"{os.urandom(8).hex()}{extension}"

    file_path = os.path.join(UPLOAD_DIR, filename)

    # Save image
    with open(file_path, "wb") as buffer:
        buffer.write(contents)

    return {
        "message": "Image uploaded successfully!",
        "image_url": f"/uploads/{filename}"
    }
