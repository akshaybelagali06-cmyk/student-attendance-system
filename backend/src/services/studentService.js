/**
 * Student Service
 * Business logic for student CRUD and face image management
 */
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');

class StudentService {
  /**
   * Create a new student
   */
  async create(studentData, userId) {
    // Check for duplicate student ID
    const existing = await Student.findOne({ studentId: studentData.studentId });
    if (existing) {
      throw ApiError.conflict(`Student ID '${studentData.studentId}' already exists`);
    }

    const student = await Student.create({
      ...studentData,
      registeredBy: userId,
    });

    return student;
  }

  /**
   * Get all students with pagination and filtering
   */
  async getAll(query) {
    const {
      page = 1,
      limit = 20,
      search = '',
      department,
      semester,
      section,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    // Build filter
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (section) filter.section = section;
    if (isActive !== undefined) filter.isActive = isActive;

    // Execute query
    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [students, total] = await Promise.all([
      Student.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('registeredBy', 'name email')
        .lean(),
      Student.countDocuments(filter),
    ]);

    return {
      students,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Get student by ID
   */
  async getById(id) {
    const student = await Student.findById(id).populate('registeredBy', 'name email');
    if (!student) {
      throw ApiError.notFound('Student not found');
    }
    return student;
  }

  /**
   * Update student
   */
  async update(id, updateData) {
    const student = await Student.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!student) {
      throw ApiError.notFound('Student not found');
    }

    return student;
  }

  /**
   * Soft delete student
   */
  async delete(id) {
    const student = await Student.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!student) {
      throw ApiError.notFound('Student not found');
    }

    return student;
  }

  /**
   * Add face images to student
   */
  async addFaceImages(id, imageUrls) {
    const student = await Student.findById(id);
    if (!student) {
      throw ApiError.notFound('Student not found');
    }

    const newImages = imageUrls.map((url) => ({
      url,
      uploadedAt: new Date(),
    }));

    student.faceImages.push(...newImages);
    await student.save();

    return student;
  }

  /**
   * Remove a face image
   */
  async removeFaceImage(studentId, imageId) {
    const student = await Student.findById(studentId);
    if (!student) {
      throw ApiError.notFound('Student not found');
    }

    student.faceImages = student.faceImages.filter(
      (img) => img._id.toString() !== imageId
    );

    // If no more images, reset face registration status
    if (student.faceImages.length === 0) {
      student.isFaceRegistered = false;
      student.faceEmbeddings = [];
    }

    await student.save();
    return student;
  }

  /**
   * Update face embeddings for a student
   */
  async updateEmbeddings(id, embeddings) {
    const student = await Student.findByIdAndUpdate(
      id,
      {
        faceEmbeddings: embeddings,
        isFaceRegistered: embeddings.length > 0,
      },
      { new: true }
    );

    if (!student) {
      throw ApiError.notFound('Student not found');
    }

    return student;
  }

  /**
   * Get all students with face embeddings (for recognition)
   */
  async getAllWithEmbeddings(department, semester) {
    const filter = {
      isActive: true,
      isFaceRegistered: true,
      'faceEmbeddings.0': { $exists: true }, // Has at least one embedding
    };

    if (department) filter.department = department;
    if (semester) filter.semester = semester;

    return Student.find(filter)
      .select('studentId name department semester section faceEmbeddings')
      .lean();
  }

  /**
   * Get departments list
   */
  async getDepartments() {
    return Student.distinct('department', { isActive: true });
  }
}

module.exports = new StudentService();
