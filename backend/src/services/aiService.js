/**
 * AI Service Client
 * Communicates with the Python FastAPI AI microservice
 */
const axios = require('axios');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

class AIService {
  constructor() {
    this.client = axios.create({
      baseURL: env.AI_SERVICE_URL,
      timeout: 30000, // 30s timeout for AI processing
      headers: { 'Content-Type': 'application/json' },
    });
  }

  /**
   * Check if AI service is running
   */
  async healthCheck() {
    try {
      const res = await this.client.get('/ai/health');
      return res.data;
    } catch (error) {
      return { status: 'offline', error: error.message };
    }
  }

  /**
   * Detect faces in an image
   * @param {string} imageBase64 - Base64 encoded image
   * @returns {Object} Face locations and count
   */
  async detectFaces(imageBase64) {
    try {
      const res = await this.client.post('/ai/detect', {
        image: imageBase64,
      });
      return res.data;
    } catch (error) {
      this._handleError(error, 'Face detection');
    }
  }

  /**
   * Generate face embeddings from images
   * @param {string[]} images - Array of base64 encoded images
   * @returns {number[][]} Array of 128-dim embedding vectors
   */
  async generateEmbeddings(images) {
    try {
      const res = await this.client.post('/ai/encode', {
        images,
      });
      return res.data;
    } catch (error) {
      this._handleError(error, 'Face encoding');
    }
  }

  /**
   * Recognize faces in image against known embeddings
   * @param {string} imageBase64 - Base64 encoded image
   * @param {Object[]} knownFaces - Array of { studentId, name, embeddings }
   * @param {number} threshold - Confidence threshold (default 0.5)
   * @returns {Object[]} Matched faces with confidence scores
   */
  async recognizeFaces(imageBase64, knownFaces, threshold = 0.5) {
    try {
      const res = await this.client.post('/ai/recognize', {
        image: imageBase64,
        known_faces: knownFaces,
        threshold,
      });
      return res.data;
    } catch (error) {
      this._handleError(error, 'Face recognition');
    }
  }

  /**
   * Handle AI service errors
   */
  _handleError(error, operation) {
    if (error.response) {
      const msg = error.response.data?.detail || error.response.data?.message || 'AI service error';
      throw ApiError.badRequest(`${operation} failed: ${msg}`);
    } else if (error.code === 'ECONNREFUSED') {
      throw ApiError.internal(
        'AI service is not running. Please start the Python AI microservice on port 8000.'
      );
    } else if (error.code === 'ECONNABORTED') {
      throw ApiError.internal(`${operation} timed out. The image may be too large.`);
    } else {
      throw ApiError.internal(`${operation} failed: ${error.message}`);
    }
  }
}

module.exports = new AIService();
