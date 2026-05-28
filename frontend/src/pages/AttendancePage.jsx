import React, { useState, useEffect } from 'react';
import { Search, Eye, Calendar, Clock, Edit2, Check, X, FileSpreadsheet } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import useSessionStore from '../store/sessionStore';
import useAttendanceStore from '../store/attendanceStore';
import useUiStore from '../store/uiStore';
import studentService from '../services/studentService';

const AttendancePage = () => {
  const { sessions, fetchSessions, isLoading: sessionsLoading } = useSessionStore();
  const { sessionAttendance, fetchSessionAttendance, markManual, isLoading: attendanceLoading } = useAttendanceStore();
  const { addToast } = useUiStore();

  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [editStatus, setEditStatus] = useState('present');

  // Manual marking modal state
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [manualStatus, setManualStatus] = useState('present');
  const [classStudents, setClassStudents] = useState([]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Load attendance when session selected
  useEffect(() => {
    if (selectedSessionId) {
      fetchSessionAttendance(selectedSessionId);
    }
  }, [selectedSessionId, fetchSessionAttendance]);

  const handleSelectSession = (e) => {
    setSelectedSessionId(e.target.value);
  };

  const startEditing = (record) => {
    setEditingRecordId(record._id);
    setEditStatus(record.status);
  };

  const saveEdit = async (record) => {
    try {
      await markManual({
        studentId: record.student._id,
        sessionId: selectedSessionId,
        status: editStatus
      });
      setEditingRecordId(null);
      fetchSessionAttendance(selectedSessionId);
    } catch (e) {
      // Toast displays error
    }
  };

  const selectedSession = sessions.find(s => s._id === selectedSessionId);

  // Filter local attendance list based on search query
  const filteredAttendance = sessionAttendance.filter(record => 
    record.student?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.student?.studentId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Attendance Management</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Review class session attendance sheets and perform manual overrides.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Select Session Card */}
        <div className="space-y-6">
          <Card title="Select Class Session" subtitle="Choose a session to view the attendance sheet">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-secondary)] tracking-wider block mb-1">Session</label>
                <select
                  value={selectedSessionId}
                  onChange={handleSelectSession}
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  <option value="">-- Choose Session --</option>
                  {sessions.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.title} ({new Date(s.date).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSession && (
                <div className="pt-4 border-t border-[var(--border)] space-y-3">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">Session Summary</h4>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/10">
                      <span className="text-[10px] uppercase text-emerald-600 dark:text-emerald-400 block font-semibold">Present</span>
                      <span className="text-base font-bold text-[var(--text-primary)] mt-1 block">{selectedSession.totalPresent || 0}</span>
                    </div>
                    <div className="p-2.5 bg-red-500/10 rounded-xl border border-red-500/10">
                      <span className="text-[10px] uppercase text-red-600 dark:text-red-400 block font-semibold">Absent</span>
                      <span className="text-base font-bold text-[var(--text-primary)] mt-1 block">{selectedSession.totalAbsent || 0}</span>
                    </div>
                    <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/10">
                      <span className="text-[10px] uppercase text-amber-600 dark:text-amber-400 block font-semibold">Late</span>
                      <span className="text-base font-bold text-[var(--text-primary)] mt-1 block">{selectedSession.totalLate || 0}</span>
                    </div>
                  </div>
                  <div className="text-[10px] font-semibold text-[var(--text-secondary)] space-y-1">
                    <p>Department: {selectedSession.department}</p>
                    <p>Semester: Sem {selectedSession.semester} • Section {selectedSession.section || 'A'}</p>
                    <p>Status: <span className="capitalize">{selectedSession.status}</span></p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Attendance Records Table */}
        <div className="lg:col-span-2 space-y-6">
          {selectedSessionId ? (
            <Card 
              title="Attendance Roster" 
              subtitle={`Attendance records for "${selectedSession?.title || 'Selected Session'}"`}
              headerAction={
                <div className="relative">
                  <Search className="absolute inset-y-0 left-3 my-auto text-[var(--text-secondary)]" size={14} />
                  <input
                    type="text"
                    placeholder="Filter student name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-1.5 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-xs text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors w-44"
                  />
                </div>
              }
            >
              <Table
                headers={['Student ID', 'Student Name', 'Status', 'Marked By', 'Override']}
                isLoading={attendanceLoading}
                isEmpty={filteredAttendance.length === 0}
                emptyMessage="No attendance records matched the query."
              >
                {filteredAttendance.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-sm text-[var(--text-primary)]">
                      {record.student?.studentId}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-[var(--text-primary)]">
                      {record.student?.name}
                    </td>
                    <td className="px-6 py-4">
                      {editingRecordId === record._id ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="px-2 py-1 text-xs rounded border border-[var(--border)] bg-[var(--bg-sidebar)] text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="present">present</option>
                          <option value="absent">absent</option>
                          <option value="late">late</option>
                        </select>
                      ) : (
                        <Badge variant={record.status === 'present' ? 'success' : record.status === 'late' ? 'warning' : 'danger'}>
                          {record.status}
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-[var(--text-secondary)] capitalize">
                      {record.markedBy}
                      {record.markedBy === 'ai' && record.confidenceScore && ` (${(record.confidenceScore * 100).toFixed(0)}%)`}
                    </td>
                    <td className="px-6 py-4">
                      {editingRecordId === record._id ? (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => saveEdit(record)}
                            className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                          >
                            <Check size={12} />
                          </button>
                          <button
                            onClick={() => setEditingRecordId(null)}
                            className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-[var(--text-secondary)] hover:bg-slate-300 transition-colors"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEditing(record)}
                          className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[var(--text-primary)] transition-colors"
                        >
                          <Edit2 size={12} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </Table>
            </Card>
          ) : (
            <div className="h-64 glass rounded-2xl flex flex-col items-center justify-center text-[var(--text-secondary)] border border-[var(--border)]">
              <ClipboardList size={36} className="text-slate-400 mb-2" />
              <p className="text-sm font-semibold">No session selected</p>
              <p className="text-xs max-w-xs text-center mt-1">Select a class session in the sidebar module to populate the student attendance roster.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AttendancePage;
import { ClipboardList as ClipboardListIcon } from 'lucide-react';
