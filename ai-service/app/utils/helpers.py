import base64
import io
import urllib.request
import numpy as np
import cv2
from PIL import Image
from app.utils.exceptions import InvalidImageError

def decode_image(image_source: str) -> np.ndarray:
    """
    Decodes an image from base64 (raw or data URI) or downloads it from a URL.
    Returns:
        np.ndarray: Image in RGB format (numpy array)
    """
    try:
        # Check if it is a remote URL
        if image_source.startswith("http://") or image_source.startswith("https://"):
            req = urllib.request.Request(
                image_source, 
                headers={'User-Agent': 'Mozilla/5.0'}
            )
            with urllib.request.urlopen(req) as response:
                image_bytes = response.read()
            nparr = np.frombuffer(image_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if img is None:
                raise InvalidImageError("Could not decode image from URL")
            return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            
        # Check if it is a Data URI
        if "," in image_source:
            _, base64_data = image_source.split(",", 1)
        else:
            base64_data = image_source

        # Decode base64
        image_bytes = base64.b64decode(base64_data)
        image = Image.open(io.BytesIO(image_bytes))
        
        # Convert to RGB (in case of RGBA, grayscale, etc.)
        if image.mode != "RGB":
            image = image.convert("RGB")
            
        return np.array(image)
    except Exception as e:
        raise InvalidImageError(f"Failed to process image: {str(e)}")
