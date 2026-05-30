import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Play, Square, Users, UserCheck, Radio, AlertTriangle } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import WebcamCapture from '../components/camera/WebcamCapture';
import useSessionStore from '../store/sessionStore';
import useUiStore from '../store/uiStore';

const LivePage = () => {
  const navigate = useNavigate();
  const { activeSession, checkActiveSession, endSession, isLoading } = useSessionStore();
  const { addToast } = useUiStore();

  const [checking, setChecking] = useState(true);
  // Roster of students recognized in the current live run (de-duplicated by id)
  const [recognizedRoster, setRecognizedRoster] = useState([]);

  useEffect(() => {
    (async () => {
      setChecking(true);
      await checkActiveSession();
      setChecking(false);
    })();
  }, [checkActiveSession]);

  const handleRecognized = useCallback((recognized) => {
    if (!recognized || recognized.length === 0) return;
    setRecognizedRoster((prev) => {
      const map = new Map(prev.map((r) => [r.studentId || r.name, r]));
      recognized.forEach((r) => {
        if (!r.studentId && !r.name) return;
        const key = r.studentId || r.name;
        const existing = map.get(key);
        // Keep the highest-confidence sighting and remember first-seen timestamp
        if (!existing || (r.confidence || 0) > (existing.confidence || 0)) {
          map.set(key, {
            ...r,
            firstSeen: existing?.firstSeen || new Date(),
          });
        }
      });
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.firstSeen) - new Date(a.firstSeen)
      );
    });
  }, []);

  const handleEndSession = async () => {
    if (!activeSession) return;
    if (!window.confirm('End this attendance session? The camera will stop and the session will be closed.')) {
      return;
    }
    try {
      await endSession(activeSession._id);
      setRecognizedRoster([]);
      addToast('Session ended. Redirecting to dashboard…', 'success');
      navigate('/');
    } catch {
      /* toast handled in store */
    }
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" className="border-indigo-500" />
      </div>
    );
  }

  // No active session — prompt the admin to start one from the dashboard
  if (!activeSession) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <Card className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 mb-5">
            <AlertTriangle size={30} />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">No active session</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-md mx-auto">
            You need an active attendance session before you can run live face recognition.
            Start one from the dashboard, then come back here.
          </p>
          <div className="mt-6">
            <Button variant="primary" icon={<Play size={16} />} onClick={() => navigate('/')}>
              Go to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader />

      {/* Active session banner */}
      <Card className="border border-emerald-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Radio size={20} className="animate-pulse" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Live Session</p>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{activeSession.title}</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {activeSession.subject || 'General'} · {activeSession.department || '—'}
                {activeSession.semester ? ` · Sem ${activeSession.semester}` : ''}
              </p>
            </div>
          </div>
          <Button variant="danger" icon={<Square size={16} />} onClick={handleEndSession} isLoading={isLoading}>
            End Session
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera feed */}
        <div className="lg:col-span-2">
          <Card title="Live Recognition" subtitle="Faces are matched against registered students in real time">
            <WebcamCapture sessionId={activeSession._id} onRecognized={handleRecognized} />
          </Card>
        </div>

        {/* Live recognized roster */}
        <div className="lg:col-span-1">
          <Card
            title="Recognized"
            subtitle="Students marked present this run"
            headerAction={
              <Badge variant="primary">
                <Users size={12} className="mr-1" />
                {recognizedRoster.filter((r) => r.studentId).length}
              </Badge>
            }
          >
            {recognizedRoster.length === 0 ? (
              <div className="text-center py-10 text-[var(--text-secondary)]">
                <UserCheck size={28} className="mx-auto mb-3 opacity-50" />
                <p className="text-sm">No students recognized yet.</p>
                <p className="text-xs mt-1">Start the camera to begin scanning.</p>
              </div>
            ) : (
              <ul className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {recognizedRoster.map((r, idx) => {
                  const matched = !!r.studentId;
                  return (
                    <li
                      key={r.studentId || r.name || idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-[var(--border)]"
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <span
                          className={`flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold uppercase ${
                            matched
                              ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                              : 'bg-red-100 dark:bg-red-950 text-red-500'
                          }`}
                        >
                          {(r.name || 'U').substring(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                            {r.name || 'Unknown'}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)] truncate">
                            {r.studentIdDisplay || r.student_id_display || (matched ? 'Present' : 'Not registered')}
                          </p>
                        </div>
                      </div>
                      {matched && (
                        <Badge variant="success">{Math.round((r.confidence || 0) * 100)}%</Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

const PageHeader = () => (
  <div className="flex items-center space-x-3">
    <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500">
      <Video size={20} />
    </span>
    <div>
      <h1 className="text-xl font-bold text-[var(--text-primary)]">Live Camera</h1>
      <p className="text-sm text-[var(--text-secondary)]">Real-time biometric attendance capture</p>
    </div>
  </div>
);

export default LivePage;
