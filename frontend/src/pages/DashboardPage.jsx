import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Video, 
  Percent, 
  BookOpen, 
  Activity, 
  Calendar,
  ChevronRight,
  Play,
  CheckCircle,
  Clock,
  UserCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';

import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import reportService from '../services/reportService';
import sessionService from '../services/sessionService';
import useSessionStore from '../store/sessionStore';
import useUiStore from '../store/uiStore';

const DashboardPage = () => {
  const { activeSession, checkActiveSession, createSession, endSession } = useSessionStore();
  const { addToast } = useUiStore();

  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Quick session form state
  const [sessionForm, setSessionForm] = useState({
    title: '',
    department: 'Computer Science',
    semester: 1,
    subject: '',
  });

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, chartRes] = await Promise.all([
        reportService.getDashboardStats(),
        reportService.getChartData(7),
      ]);
      setStats(statsRes.data);
      setChartData(chartRes.data);
    } catch (error) {
      addToast('Failed to load dashboard data: ' + error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    checkActiveSession();
  }, [checkActiveSession]);

  const handleStartSession = async (e) => {
    e.preventDefault();
    if (!sessionForm.title || !sessionForm.department || !sessionForm.semester) {
      addToast('Please fill all required session fields', 'warning');
      return;
    }

    try {
      await createSession(sessionForm);
      await fetchDashboardData(); // Refresh dashboard
    } catch (e) {
      // Toast displays error
    }
  };

  const handleEndSession = async () => {
    if (window.confirm('Are you sure you want to end this attendance session?')) {
      try {
        await endSession(activeSession._id);
        await fetchDashboardData();
      } catch (e) {
        // Toast displays error
      }
    }
  };

  if (isLoading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <Spinner size="lg" className="border-indigo-500" />
      </div>
    );
  }

  // Cards layout
  const statCards = [
    { title: 'Total Students', value: stats?.totalStudents || 0, change: `${stats?.activeStudents || 0} active`, icon: Users, color: 'text-blue-500 bg-blue-500/10' },
    { title: 'Registered Faces', value: stats?.registeredFaces || 0, change: `${((stats?.registeredFaces / (stats?.totalStudents || 1)) * 100).toFixed(0)}% enrolled`, icon: UserCheck, color: 'text-indigo-500 bg-indigo-500/10' },
    { title: 'Attendance Rate', value: `${stats?.todayAttendanceRate || 0}%`, change: 'Today\'s average', icon: Percent, color: 'text-emerald-500 bg-emerald-500/10' },
    { title: 'Total Sessions', value: stats?.totalSessions || 0, change: `${stats?.todaySessions || 0} today`, icon: BookOpen, color: 'text-amber-500 bg-amber-500/10' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Title banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">System Overview</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Real-time status updates and metrics for biometric attendance registration.</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-semibold text-[var(--text-secondary)]">
          <Calendar size={14} />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Card key={idx} hoverable className="relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">{card.title}</p>
                  <h4 className="text-2xl font-bold mt-2 text-[var(--text-primary)]">{card.value}</h4>
                </div>
                <div className={`p-3 rounded-2xl ${card.color}`}>
                  <Icon size={20} />
                </div>
              </div>
              <div className="mt-4 text-[10px] font-semibold text-[var(--text-secondary)]">
                {card.change}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main Content Area split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Analytics Charts - occupies 2 columns */}
        <div className="lg:col-span-2 space-y-8">
          <Card title="Attendance Rates (Last 7 Days)">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--bg-sidebar)', 
                      borderColor: 'var(--border)',
                      borderRadius: '12px',
                      color: 'var(--text-primary)',
                      fontSize: '12px'
                    }} 
                  />
                  <Area type="monotone" dataKey="present" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorPresent)" name="Present" />
                  <Area type="monotone" dataKey="late" stroke="#fbbf24" strokeWidth={2} fillOpacity={0} name="Late" />
                  <Area type="monotone" dataKey="absent" stroke="#f87171" strokeWidth={2} fillOpacity={0} name="Absent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Recent Activity Log */}
          <Card 
            title="Live Recognition Feed" 
            subtitle="Most recent recognition attempts detected by the camera"
            headerAction={
              <Link to="/reports" className="inline-flex items-center text-xs font-semibold text-indigo-500 hover:text-indigo-400">
                <span>View Reports</span>
                <ChevronRight size={14} />
              </Link>
            }
          >
            <div className="space-y-4">
              {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                <div className="divide-y divide-[var(--border)] max-h-80 overflow-y-auto pr-2">
                  {stats.recentActivity.map((log, idx) => (
                    <div key={log._id || idx} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-xl ${log.recognized ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                          <Activity size={16} className={log.recognized && 'animate-pulse'} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {log.recognized ? log.student?.name : 'Unknown Face'}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {log.session?.title || 'General Session'} • {new Date(log.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {log.recognized ? (
                          <Badge variant="success">Match ({(log.confidenceScore * 100).toFixed(0)}%)</Badge>
                        ) : (
                          <Badge variant="danger">Unrecognized</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-secondary)] text-sm">
                  No recognition activity logged yet.
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sessions Widget Sidebar - 1 column */}
        <div className="space-y-8">
          
          {/* Active Session Controller */}
          {activeSession ? (
            <Card className="border-emerald-500/20 bg-emerald-500/5" title="Active Session">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Recording live</span>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-[var(--text-primary)]">{activeSession.title}</h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Subject: {activeSession.subject || 'General'}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Class: {activeSession.department} (Sem {activeSession.semester})
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 py-2">
                  <div className="p-3 bg-white/40 dark:bg-slate-900/40 rounded-xl border border-[var(--border)]">
                    <span className="text-xs text-[var(--text-secondary)] block">Present</span>
                    <span className="text-xl font-bold text-[var(--text-primary)]">{activeSession.totalPresent || 0}</span>
                  </div>
                  <div className="p-3 bg-white/40 dark:bg-slate-900/40 rounded-xl border border-[var(--border)]">
                    <span className="text-xs text-[var(--text-secondary)] block">Absent</span>
                    <span className="text-xl font-bold text-[var(--text-primary)]">{activeSession.totalAbsent || 0}</span>
                  </div>
                </div>

                <div className="flex space-x-3 pt-2">
                  <Link to="/live" className="flex-1">
                    <Button variant="primary" className="w-full" icon={<Video size={14} />}>
                      Open Camera
                    </Button>
                  </Link>
                  <Button variant="danger" onClick={handleEndSession}>
                    End
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            /* Start Session Form */
            <Card title="Start Session" subtitle="Initialize live webcam attendance recording">
              <form onSubmit={handleStartSession} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--text-secondary)] tracking-wider block mb-1">Session Title</label>
                  <input
                    type="text"
                    required
                    placeholder="CSE-301 Morning Lecture"
                    value={sessionForm.title}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-2 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-[var(--text-secondary)] tracking-wider block mb-1">Department</label>
                  <select
                    value={sessionForm.department}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full px-4 py-2 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Comm">Electronics & Comm</option>
                    <option value="Mechanical Eng">Mechanical Eng</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--text-secondary)] tracking-wider block mb-1">Semester</label>
                    <select
                      value={sessionForm.semester}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, semester: parseInt(e.target.value) }))}
                      className="w-full px-4 py-2 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>Sem {s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-[var(--text-secondary)] tracking-wider block mb-1">Subject Code</label>
                    <input
                      type="text"
                      placeholder="CS-301"
                      value={sessionForm.subject}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, subject: e.target.value }))}
                      className="w-full px-4 py-2 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full mt-2"
                  icon={<Play size={14} />}
                >
                  Start Session
                </Button>
              </form>
            </Card>
          )}

          {/* Quick System status Card */}
          <Card title="AI Service Status">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">FastAPI Service</span>
              </div>
              <Badge variant="success">Online</Badge>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">Database (MongoDB)</span>
              </div>
              <Badge variant="success">Connected</Badge>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
