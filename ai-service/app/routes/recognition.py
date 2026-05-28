from fastapi import APIRouter
from app.models.schemas import (
    EncodeRequest, 
    EncodeResponse, 
    RecognizeRequest, 
    RecognizeResponse,
    FaceRecognitionResult,
    FaceLocation
)
from app.utils.helpers import decode_image
from app.utils.exceptions import FaceRegistrationError
from app.services.face_detector import FaceDetector
from app.services.face_encoder import FaceEncoder
from app.services.face_matcher import FaceMatcher

router = APIRouter(prefix="/ai")

@router.post("/encode", response_model=EncodeResponse)
async def encode_faces(payload: EncodeRequest):
    """
    Generates face embeddings for multiple uploaded student images.
    """
    embeddings = []
    for idx, img_str in enumerate(payload.images):
        try:
            rgb_image = decode_image(img_str)
            embedding = FaceEncoder.generate_single_embedding(rgb_image)
            embeddings.append(embedding)
        except Exception as e:
            # Propagate the error with image index context
            raise FaceRegistrationError(f"Image {idx+1} could not be registered: {str(e)}")
            
    return EncodeResponse(embeddings=embeddings)

@router.post("/recognize", response_model=RecognizeResponse)
async def recognize_faces(payload: RecognizeRequest):
    """
    Detects and matches all faces in a frame against a list of known students.
    """
    # 1. Decode the captured webcam frame
    rgb_image = decode_image(payload.image)
    
    # 2. Detect all faces in the frame
    locations = FaceDetector.detect_face_locations(rgb_image)
    
    if not locations:
        return RecognizeResponse(faces=[])
        
    # 3. Generate embeddings for all detected face locations
    encodings = FaceEncoder.generate_embeddings(rgb_image, locations)
    
    results = []
    
    # 4. Compare each face against known embeddings
    for loc, encoding in zip(locations, encodings):
        match_res = FaceMatcher.match_face(
            unknown_encoding=encoding,
            known_faces=payload.known_faces,
            threshold=payload.threshold
        )
        
        # Convert location tuple (top, right, bottom, left) to FaceLocation schema
        face_loc = FaceLocation(
            top=loc[0],
            right=loc[1],
            bottom=loc[2],
            left=loc[3]
        )
        
        results.append(
            FaceRecognitionResult(
                location=face_loc,
                matched=match_res["matched"],
                student_id=match_res["student_id"],
                student_id_display=match_res["student_id_display"],
                name=match_res["name"],
                confidence=match_res["confidence"]
            )
        )
        
    return RecognizeResponse(faces=results)
