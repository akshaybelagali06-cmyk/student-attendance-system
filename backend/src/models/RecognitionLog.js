/**
 * Recognition Log Model
 * Logs every face recognition attempt for auditing and debugging
 */
const mongoose = require('mongoose');

const recognitionLogSchema = new mongoose.Schema(
  {
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      default: null,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null, // null if unknown face
    },
    recognized: {
      type: Boolean,
      required: true,
    },
    confidenceScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0,
    },
    faceLocation: {
      top: { type: Number, default: 0 },
      right: { type: Number, default: 0 },
      bottom: { type: Number, default: 0 },
      left: { type: Number, default: 0 },
    },
    imageSnapshot: {
      type: String,
      default: '',
    },
    errorMessage: {
      type: String,
      default: '',
    },
    processingTimeMs: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient log queries
recognitionLogSchema.index({ session: 1 });
recognitionLogSchema.index({ createdAt: -1 });
recognitionLogSchema.index({ recognized: 1 });
recognitionLogSchema.index({ student: 1 });

module.exports = mongoose.model('RecognitionLog', recognitionLogSchema);
