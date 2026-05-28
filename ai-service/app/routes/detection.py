from fastapi import APIRouter
from app.models.schemas import DetectRequest, DetectResponse
from app.utils.helpers import decode_image
from app.services.face_detector import FaceDetector

router = APIRouter(prefix="/ai")

@router.post("/detect", response_model=DetectResponse)
async def detect_faces(payload: DetectRequest):
    # Decode the base64 or URL image
    rgb_image = decode_image(payload.image)
    
    # Run face detection
    raw_locations = FaceDetector.detect_face_locations(rgb_image)
    formatted_locations = FaceDetector.to_dict_format(raw_locations)
    
    return DetectResponse(
        face_count=len(formatted_locations),
        locations=formatted_locations
    )
