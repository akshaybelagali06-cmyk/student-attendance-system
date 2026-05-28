import face_recognition
from app.utils.exceptions import NoFaceDetectedError

class FaceEncoder:
    @staticmethod
    def generate_embeddings(rgb_image, face_locations=None):
        """
        Generate 128-dimensional face embeddings for faces in the image.
        Returns:
            list[list[float]]: List of embeddings
        """
        encodings = face_recognition.face_encodings(rgb_image, known_face_locations=face_locations)
        return [enc.tolist() for enc in encodings]

    @staticmethod
    def generate_single_embedding(rgb_image):
        """
        Generates exactly one embedding from the image.
        Used for registering a student's face.
        """
        # Detect face first
        face_locations = face_recognition.face_locations(rgb_image)
        if not face_locations:
            raise NoFaceDetectedError("No face detected in the registration image")
            
        # We take the first detected face (usually there is only one in registration photo)
        encodings = face_recognition.face_encodings(rgb_image, known_face_locations=[face_locations[0]])
        if not encodings:
            raise NoFaceDetectedError("Failed to extract face encoding")
            
        return encodings[0].tolist()
