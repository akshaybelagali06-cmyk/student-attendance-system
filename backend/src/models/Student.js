/**
 * Student Model
 * Stores student profile data and face embeddings for recognition
 */
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 8'],
      max: [8, 'Semester must be between 1 and 8'],
    },
    section: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'A',
    },
    faceImages: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' }, // Cloudinary public ID
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    faceEmbeddings: {
      type: [[Number]], // Array of 128-dimensional float arrays
      default: [],
    },
    isFaceRegistered: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    registeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast queries
studentSchema.index({ studentId: 1 }, { unique: true });
studentSchema.index({ department: 1, semester: 1 });
studentSchema.index({ name: 'text' }); // Text search index
studentSchema.index({ isActive: 1 });

// Virtual: total face images count
studentSchema.virtual('faceImageCount').get(function () {
  return this.faceImages ? this.faceImages.length : 0;
});

// Ensure virtuals are included in JSON
studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);
