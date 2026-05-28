import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Filter, Edit, Trash, Eye, CheckCircle2, AlertTriangle } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import useStudentStore from '../store/studentStore';
import useUiStore from '../store/uiStore';

const StudentsPage = () => {
  const {
    students,
    departments,
    pagination,
    isLoading,
    isActionLoading,
    fetchStudents,
    fetchDepartments,
    createStudent,
    updateStudent,
    deleteStudent,
  } = useStudentStore();
  
  const { addToast } = useUiStore();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [semFilter, setSemFilter] = useState('');
  const [page, setPage] = useState(1);

  // Modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [currentId, setCurrentId] = useState(null);
  
  const [formData, setFormData] = useState({
    studentId: '',
    name: '',
    email: '',
    phone: '',
    department: 'Computer Science',
    semester: 1,
    section: 'A',
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const loadStudents = () => {
    fetchStudents({
      page,
      search,
      department: deptFilter,
      semester: semFilter ? parseInt(semFilter) : undefined,
    });
  };

  useEffect(() => {
    loadStudents();
  }, [page, deptFilter, semFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadStudents();
  };

  const handleOpenCreateModal = () => {
    setFormData({
      studentId: '',
      name: '',
      email: '',
      phone: '',
      department: departments[0] || 'Computer Science',
      semester: 1,
      section: 'A',
    });
    setFormErrors({});
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (student) => {
    setFormData({
      studentId: student.studentId,
      name: student.name,
      email: student.email || '',
      phone: student.phone || '',
      department: student.department,
      semester: student.semester,
      section: student.section || 'A',
    });
    setFormErrors({});
    setModalMode('edit');
    setCurrentId(student._id);
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.studentId.trim()) errors.studentId = 'Student ID is required';
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Invalid email address';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (modalMode === 'create') {
        await createStudent(formData);
      } else {
        await updateStudent(currentId, formData);
      }
      setIsModalOpen(false);
      loadStudents();
    } catch (e) {
      // Handled by store
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete/deactivate this student?')) {
      try {
        await deleteStudent(id);
        loadStudents();
      } catch (e) {
        // Handled by store
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Student Registry</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Manage enrolled student profiles and their facial biometric records.</p>
        </div>
        <Button
          variant="primary"
          onClick={handleOpenCreateModal}
          icon={<UserPlus size={16} />}
        >
          Add Student
        </Button>
      </div>

      {/* Filter and Search Bar Card */}
      <Card className="py-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-center gap-4">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="absolute inset-y-0 left-4 my-auto text-[var(--text-secondary)]" size={16} />
            <input
              type="text"
              placeholder="Search by student name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Department Filter */}
          <div className="w-full md:w-48">
            <select
              value={deptFilter}
              onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">All Departments</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics & Comm">Electronics & Comm</option>
              <option value="Mechanical Eng">Mechanical Eng</option>
            </select>
          </div>

          {/* Semester Filter */}
          <div className="w-full md:w-36">
            <select
              value={semFilter}
              onChange={(e) => { setSemFilter(e.target.value); setPage(1); }}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Sem {s}</option>
              ))}
            </select>
          </div>

          <Button type="submit" variant="secondary" className="w-full md:w-auto" icon={<Filter size={14} />}>
            Search
          </Button>
        </form>
      </Card>

      {/* Students Data Table */}
      <Table
        headers={['ID', 'Name / Contact', 'Dept / Class', 'Face Status', 'Actions']}
        isLoading={isLoading}
        isEmpty={students.length === 0}
        emptyMessage="No students found matching the filter criteria."
      >
        {students.map((student) => (
          <tr key={student._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
            <td className="px-6 py-4 font-semibold text-sm text-[var(--text-primary)]">
              {student.studentId}
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-500 uppercase">
                  {student.name.substring(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{student.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{student.email || 'No email'}</p>
                </div>
              </div>
            </td>
            <td className="px-6 py-4">
              <p className="text-sm font-medium text-[var(--text-primary)]">{student.department}</p>
              <p className="text-xs text-[var(--text-secondary)]">Sem {student.semester} • Sec {student.section || 'A'}</p>
            </td>
            <td className="px-6 py-4">
              {student.isFaceRegistered ? (
                <span className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-semibold text-xs bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full">
                  <CheckCircle2 size={12} />
                  <span>Registered ({student.faceImages?.length || 0} pics)</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 text-amber-600 dark:text-amber-400 font-semibold text-xs bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-full">
                  <AlertTriangle size={12} />
                  <span>Unregistered</span>
                </span>
              )}
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center space-x-2">
                <Link to={`/students/${student._id}`} title="View Profile">
                  <button className="p-2 rounded-xl text-blue-500 hover:bg-blue-500/10 transition-colors">
                    <Eye size={16} />
                  </button>
                </Link>
                <button
                  onClick={() => handleOpenEditModal(student)}
                  className="p-2 rounded-xl text-indigo-500 hover:bg-indigo-500/10 transition-colors"
                  title="Edit details"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDelete(student._id)}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-500/10 transition-colors"
                  title="Deactivate student"
                >
                  <Trash size={16} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {/* Pagination controls */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <span className="text-xs text-[var(--text-secondary)] font-semibold">
            Showing Page {pagination.page} of {pagination.pages} ({pagination.total} students)
          </span>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(prev => prev - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === pagination.pages}
              onClick={() => setPage(prev => prev + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create / Edit Student Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Register New Student' : 'Edit Student Profile'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <Input
            label="Student ID / Code"
            name="studentId"
            type="text"
            required
            disabled={modalMode === 'edit'}
            value={formData.studentId}
            onChange={handleInputChange}
            placeholder="STU-2026-001"
            error={formErrors.studentId}
          />
          <Input
            label="Full Name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Admin Kumar"
            error={formErrors.name}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="student@college.edu"
              error={formErrors.email}
            />
            <Input
              label="Phone Number"
              name="phone"
              type="text"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+91 9988776655"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Input
                label="Department"
                name="department"
                type="select"
                value={formData.department}
                onChange={handleInputChange}
                options={[
                  { value: 'Computer Science', label: 'Computer Science' },
                  { value: 'Information Technology', label: 'Information Technology' },
                  { value: 'Electronics & Comm', label: 'Electronics & Comm' },
                  { value: 'Mechanical Eng', label: 'Mechanical Eng' },
                ]}
              />
            </div>
            <div>
              <Input
                label="Semester"
                name="semester"
                type="select"
                value={formData.semester}
                onChange={handleInputChange}
                options={[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({ value: s, label: `Sem ${s}` }))}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-[var(--border)]">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isActionLoading}>
              {modalMode === 'create' ? 'Register' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentsPage;
