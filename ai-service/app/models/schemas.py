from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class DetectRequest(BaseModel):
    image: str

class FaceLocation(BaseModel):
    top: int
    right: int
    bottom: int
    left: int

class DetectResponse(BaseModel):
    face_count: int
    locations: List[FaceLocation]

class EncodeRequest(BaseModel):
    images: List[str]

class EncodeResponse(BaseModel):
    embeddings: List[List[float]]

class KnownFace(BaseModel):
    id: str
    studentId: str
    name: str
    embeddings: List[List[float]]

class RecognizeRequest(BaseModel):
    image: str
    known_faces: List[KnownFace]
    threshold: Optional[float] = 0.5

class FaceRecognitionResult(BaseModel):
    location: FaceLocation
    matched: bool
    student_id: Optional[str] = None
    student_id_display: Optional[str] = None
    name: Optional[str] = None
    confidence: Optional[float] = 0.0

class RecognizeResponse(BaseModel):
    faces: List[FaceRecognitionResult]
