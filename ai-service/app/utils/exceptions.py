from fastapi import HTTPException, status

class InvalidImageError(HTTPException):
    def __init__(self, detail: str = "Invalid image format or corrupted image"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)

class NoFaceDetectedError(HTTPException):
    def __init__(self, detail: str = "No face detected in the image"):
        super().__init__(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=detail)

class FaceRegistrationError(HTTPException):
    def __init__(self, detail: str = "Face registration failed"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)
