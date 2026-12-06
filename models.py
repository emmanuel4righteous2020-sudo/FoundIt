
from sqlalchemy import Column, Integer, String, Text
from database import Base


class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(50), nullable=False)
    location = Column(String(150), nullable=False)
    date_found = Column(String(30), nullable=False)
    image_url = Column(String(255), nullable=True)
    contact = Column(String(100), nullable=False)
