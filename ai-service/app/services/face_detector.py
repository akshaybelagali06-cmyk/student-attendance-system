import face_recognition
from app.config import settings

class FaceDetector:
    @staticmethod
    def detect_face_locations(rgb_image):
        """
        Detect face bounding boxes in an image.
        Returns:
            list[tuple[int, int, int, int]]: List of (top, right, bottom, left) coordinates
        """
        # settings.model_type is either 'hog' (fast on CPU) or 'cnn' (more accurate, GPU-accelerated)
        return face_recognition.face_locations(rgb_image, model=settings.model_type)

    @staticmethod
    def to_dict_format(locations):
        """
        Converts (top, right, bottom, left) tuples to dictionaries.
        """
        return [
            {"top": loc[0], "right": loc[1], "bottom": loc[2], "left": loc[3]}
            for loc in locations
        ]
