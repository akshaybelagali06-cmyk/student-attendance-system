import face_recognition
import numpy as np

class FaceMatcher:
    @staticmethod
    def match_face(unknown_encoding, known_faces, threshold=0.5):
        """
        Compare an unknown face encoding against all known students' embeddings.
        Args:
            unknown_encoding (list[float]): 128-dim face encoding
            known_faces (list[KnownFace]): List of known students and their embeddings
            threshold (float): Recognition threshold (Euclidean distance)
        Returns:
            dict: Match results
        """
        best_match = None
        min_distance = 1.0  # Max possible distance is ~1.0
        
        # Convert unknown encoding to numpy array
        unknown_arr = np.array(unknown_encoding)
        
        for student in known_faces:
            if not student.embeddings:
                continue
            
            # Convert list of embeddings to numpy array
            student_encodings = [np.array(emb) for emb in student.embeddings]
            
            # Compute Euclidean distances to all embeddings of this student
            distances = face_recognition.face_distance(student_encodings, unknown_arr)
            
            if len(distances) > 0:
                student_min_dist = np.min(distances)
                # If this is the closest match so far, track it
                if student_min_dist < min_distance:
                    min_distance = student_min_dist
                    best_match = student
                    
        # Check if the closest match is within the acceptable threshold
        if best_match and min_distance <= threshold:
            # Confidence calculation:
            # 1.0 - min_distance gives a value between 0.0 (poor) and 1.0 (perfect)
            confidence = 1.0 - min_distance
            # Ensure it falls strictly in the [0, 1] range
            confidence = max(0.0, min(1.0, confidence))
            
            return {
                "matched": True,
                "student_id": best_match.id,
                "student_id_display": best_match.studentId,
                "name": best_match.name,
                "confidence": float(round(confidence, 4))
            }
            
        return {
            "matched": False,
            "student_id": None,
            "student_id_display": None,
            "name": "Unknown",
            "confidence": 0.0
        }
