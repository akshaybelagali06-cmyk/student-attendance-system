/**
 * Attendance Model
 * Records each student's attendance for a specific session
 * Compound index prevents duplicate attendance per session
 */
const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: [true, 'Session reference is required'],
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late'],
      default: 'present',
    },
    markedAt: {
      type: Date,
      default: Date.now,
    },
    markedBy: {
      type: String,
      enum: ['ai', 'manual'],
      default: 'ai',
    },
    confidenceScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0,
    },
    capturedImage: {
      type: String, // Snapshot URL at time of recognition
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index: one attendance record per student per session
attendanceSchema.index({ student: 1, session: 1 }, { unique: true });
attendanceSchema.index({ session: 1 });
attendanceSchema.index({ student: 1 });
attendanceSchema.index({ createdAt: -1 });
attendanceSchema.index({ status: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
