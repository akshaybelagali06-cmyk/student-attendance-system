import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routes import health, detection, recognition

app = FastAPI(
    title="AI Face Recognition Attendance Service",
    description="Python microservice for face detection, encoding generation, and matching.",
    version="1.0.0"
)

# CORS middleware config
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(health.router)
app.include_router(detection.router)
app.include_router(recognition.router)

@app.get("/")
async def root():
    return {
        "message": "AI Face Recognition Attendance Microservice is online.",
        "docs": "/docs"
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=True
    )
