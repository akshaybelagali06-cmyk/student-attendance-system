import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    host: str = "0.0.0.0"
    port: int = 8000
    
    # AI Config
    tolerance: float = 0.5  # Euclidean distance threshold (lower is stricter)
    model_type: str = "hog"  # 'hog' (fast, CPU) or 'cnn' (slow, GPU/more accurate)
    max_faces: int = 10
    
    # Cors
    cors_origins: list[str] = ["*"]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
