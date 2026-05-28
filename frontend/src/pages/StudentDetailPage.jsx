import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import Webcam from 'react-webcam';
import { 
  ArrowLeft, 
  Upload, 
  Camera, 
  Trash, 
  Cpu, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  AlertTriangle,
  CheckCircle2,
  Lock,
  Plus
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import useStudentStore from '../store/studentStore';
import useAttendanceStore from '../store/attendanceStore';
import useUiStore from '../store/uiStore';

const StudentDetailPage = () => {
  const { id } = useParams();
  const { 
    selectedStudent, 
    isLoading, 
    isActionLoading, 
    fetchStudent, 
    uploadFaceImages, 
    registerFace, 
    removeFaceImage 
  } = useStudentStore();

  const { studentAttendance, fetchStudentAttendance } = useAttendanceStore();
  const { addToast } = useUiStore();
  const webcamRef = useRef(null);

  // Upload state
  const [selectedFiles, setSelectedFiles] = useState([]);
  
  // Camera capture modal state
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [capturedSnaps, setCapturedSnaps] = useState([]);

  useEffect(() => {
    fetchStudent(id);
    fetchStudentAttendance(id);
  }, [id, fetchStudent, fetchStudentAttendance]);

  // Convert base64 capture to File object
  const dataURLtoFile = (dataurl, filename) => {
    let arr = dataurl.split(','),
      mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]),
      n = bstr.length,
      u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const handleFileChange = (e) => {
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleFileUpload = async () => {
    if (selectedFiles.length === 0) return;
    try {
      await uploadFaceImages(id, selectedFiles);
      setSelectedFiles([]);
      fetchStudent(id);
    } catch (e) {
      // Toast handles error
    }
  };

  const captureSnap = () => {
    if (!webcamRef.current) return;
    const snap = webcamRef.current.getScreenshot();
    if (snap) {
      setCapturedSnaps(prev => [...prev, snap]);
      addToast('Snapshot captured!', 'info', 1500);
    }
  };

  const handleUploadSnaps = async () => {
    if (capturedSnaps.length === 0) return;
    
    // Convert base64 captures to Files
    const files = capturedSnaps.map((snap, index) => 
      dataURLtoFile(snap, `captured-face-${index}-${Date.now()}.jpg`)
    );

    try {
      await uploadFaceImages(id, files);
      setCapturedSnaps([]);
      setIsCameraModalOpen(false);
      fetchStudent(id);
    } catch (e) {
      // Toast handles error
    }
  };

  const handleRegisterFace = async () => {
    if (!selectedStudent?.faceImages?.length) {
      addToast('Please upload at least one face image first', 'warning');
      return;
    }
    try {
      await registerFace(id);
      fetchStudent(id);
    } catch (e) {
      // Toast handles error
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (window.confirm('Remove this face photo? You may need to compile biometrics again.')) {
      try {
        await removeFaceImage(id, imageId);
        fetchStudent(id);
      } catch (e) {
        // Toast handles error
      }
    }
  };

  if (isLoading || !selectedStudent) {
    return (
      <div className="h-[75vh] flex items-center justify-center">
        <Spinner size="lg" className="border-indigo-500" />
      </div>
    );
  }

  const backendUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

  return (
    <div className="space-y-8">
      {/* Back button and profile title */}
      <div className="flex items-center space-x-4">
        <Link to="/students">
          <button className="p-2.5 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[var(--text-primary)] transition-colors">
            <ArrowLeft size={16} />
          </button>
        </Link>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Student Profile</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {selectedStudent.name} • {selectedStudent.studentId}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: General Profile Info */}
        <div className="space-y-8">
          <Card title="Student Details">
            <div className="flex flex-col items-center pb-6 border-b border-[var(--border)] mb-6">
              <div className="w-20 h-20 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-3xl font-bold uppercase ring-4 ring-indigo-500/10 mb-4">
                {selectedStudent.name.substring(0, 2)}
              </div>
              <h4 className="text-base font-bold text-[var(--text-primary)]">{selectedStudent.name}</h4>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{selectedStudent.studentId}</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-sm">
                <User className="text-[var(--text-secondary)]" size={16} />
                <div>
                  <span className="text-xs text-[var(--text-secondary)] block">Class</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {selectedStudent.department} (Sem {selectedStudent.semester} - Section {selectedStudent.section || 'A'})
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-sm">
                <Mail className="text-[var(--text-secondary)]" size={16} />
                <div>
                  <span className="text-xs text-[var(--text-secondary)] block">Email</span>
                  <span className="font-medium text-[var(--text-primary)] truncate block max-w-[200px]">
                    {selectedStudent.email || 'No email registered'}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-sm">
                <Phone className="text-[var(--text-secondary)]" size={16} />
                <div>
                  <span className="text-xs text-[var(--text-secondary)] block">Phone</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {selectedStudent.phone || 'No phone registered'}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-sm">
                <Clock className="text-[var(--text-secondary)]" size={16} />
                <div>
                  <span className="text-xs text-[var(--text-secondary)] block">Registration Date</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {new Date(selectedStudent.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* AI biometric registration card */}
          <Card title="AI Face Biometrics">
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[var(--border)] bg-slate-50/50 dark:bg-slate-900/30 flex items-start space-x-3">
                {selectedStudent.isFaceRegistered ? (
                  <>
                    <CheckCircle2 className="text-emerald-500 mt-0.5" size={18} />
                    <div>
                      <h5 className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Biometrics Compiled</h5>
                      <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                        Face vector embeddings ({selectedStudent.faceEmbeddings?.length || 0} templates) are compiled and stored securely.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="text-amber-500 mt-0.5" size={18} />
                    <div>
                      <h5 className="text-xs font-bold text-amber-600 dark:text-amber-400">Biometrics Missing</h5>
                      <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                        No active face templates found. Upload face photos and compile the embeddings to enable auto attendance.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <Button
                variant="primary"
                onClick={handleRegisterFace}
                isLoading={isActionLoading}
                className="w-full"
                icon={<Cpu size={14} />}
                disabled={!selectedStudent.faceImages?.length}
              >
                Compile Biometrics
              </Button>
            </div>
          </Card>
        </div>

        {/* Center Side: Facial Image Gallery and Snapping */}
        <div className="lg:col-span-2 space-y-8">
          
          <Card 
            title="Facial Biometric Gallery"
            subtitle="Upload 3-5 images showing clear facial features from multiple angles"
            headerAction={
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => { setCapturedSnaps([]); setIsCameraModalOpen(true); }}
                  icon={<Camera size={12} />}
                >
                  Snap Photo
                </Button>
                <div className="relative">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full"
                  />
                  <Button variant="secondary" size="sm" icon={<Upload size={12} />}>
                    Choose Files
                  </Button>
                </div>
              </div>
            }
          >
            {/* Display files stage list */}
            {selectedFiles.length > 0 && (
              <div className="mb-6 p-4 rounded-xl border border-dashed border-indigo-500/40 bg-indigo-500/5 flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {selectedFiles.length} photo(s) selected for upload
                </span>
                <div className="flex space-x-2">
                  <Button variant="primary" size="sm" onClick={handleFileUpload} isLoading={isActionLoading}>
                    Upload Photos
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setSelectedFiles([])}>
                    Clear
                  </Button>
                </div>
              </div>
            )}

            {/* Photo grid */}
            {selectedStudent.faceImages && selectedStudent.faceImages.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {selectedStudent.faceImages.map((img) => {
                  const resolvedUrl = img.url.startsWith('/uploads') 
                    ? `${backendUrl}${img.url}` 
                    : img.url;
                  return (
                    <div key={img._id} className="relative group aspect-square rounded-2xl border border-[var(--border)] overflow-hidden bg-slate-900 flex items-center justify-center">
                      <img
                        src={resolvedUrl}
                        alt="Face Template"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                      />
                      <button
                        onClick={() => handleDeleteImage(img._id)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-red-400 hover:text-red-500 hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete photo"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-[var(--border)] rounded-2xl text-[var(--text-secondary)] text-sm">
                No face photos registered yet. Select a photo or snap one to start.
              </div>
            )}
          </Card>

          {/* Attendance History */}
          <Card title="Attendance History">
            <Table
              headers={['Session / Subject', 'Date', 'Status', 'Method', 'Score']}
              isLoading={isLoading}
              isEmpty={studentAttendance.records?.length === 0}
              emptyMessage="No attendance records logged for this student yet."
            >
              {studentAttendance.records?.map((record) => (
                <tr key={record._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="px-6 py-4 font-semibold text-sm text-[var(--text-primary)]">
                    <p>{record.session?.title || 'Unknown Session'}</p>
                    <p className="text-xs text-[var(--text-secondary)] font-normal">{record.session?.subject || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-[var(--text-secondary)] font-semibold">
                    {new Date(record.markedAt || record.createdAt).toLocaleDateString()} • {new Date(record.markedAt || record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={record.status === 'present' ? 'success' : record.status === 'late' ? 'warning' : 'danger'}>
                      {record.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-[var(--text-primary)] capitalize">
                    {record.markedBy}
                  </td>
                  <td className="px-6 py-4 text-xs text-[var(--text-secondary)] font-bold">
                    {record.markedBy === 'ai' ? `${(record.confidenceScore * 100).toFixed(0)}%` : 'N/A'}
                  </td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>

      </div>

      {/* Snapshot Modal */}
      <Modal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        title="Webcam Snapshot Capture"
        size="lg"
      >
        <div className="space-y-6">
          <div className="relative aspect-video max-w-xl mx-auto rounded-2xl bg-black overflow-hidden border border-[var(--border)]">
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full h-full object-cover"
            />
            <button
              onClick={captureSnap}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 p-4 rounded-full bg-indigo-500 text-white shadow-lg hover:bg-indigo-600 transition-colors active:scale-95"
            >
              <Camera size={20} />
            </button>
          </div>

          {/* Capture grid list */}
          {capturedSnaps.length > 0 && (
            <div className="space-y-3">
              <h5 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Captured snapshots ({capturedSnaps.length}/5)
              </h5>
              <div className="flex flex-wrap gap-3">
                {capturedSnaps.map((snap, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-xl border border-[var(--border)] overflow-hidden bg-slate-900">
                    <img src={snap} alt="snap" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setCapturedSnaps(prev => prev.filter((_, i) => i !== idx))}
                      className="absolute -top-1 -right-1 p-0.5 rounded-full bg-red-500 text-white shadow-sm"
                    >
                      <Trash size={8} />
                    </button>
                  </div>
                ))}
                {capturedSnaps.length < 5 && (
                  <button 
                    onClick={captureSnap}
                    className="w-16 h-16 rounded-xl border border-dashed border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-indigo-500 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-[var(--border)]">
                <Button variant="outline" onClick={() => setIsCameraModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleUploadSnaps} isLoading={isActionLoading}>
                  Upload captured snapshots
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default StudentDetailPage;
