import React from 'react';
import { Settings, Sun, Moon, Monitor, Server, Cpu, Info } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import useUiStore from '../store/uiStore';

const SettingsPage = () => {
  const { theme, toggleTheme, sidebarOpen, toggleSidebar } = useUiStore();

  const apiUrl = import.meta.env.VITE_API_URL || '/api';
  const appName = import.meta.env.VITE_APP_NAME || 'AI Face Attendance';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500">
          <Settings size={20} />
        </span>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Settings</h1>
          <p className="text-sm text-[var(--text-secondary)]">Application preferences &amp; system info</p>
        </div>
      </div>

      {/* Appearance */}
      <Card title="Appearance" subtitle="Customize how the dashboard looks">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-[var(--text-secondary)]">
                {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              </span>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Theme</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Currently using <span className="font-medium capitalize">{theme}</span> mode
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={toggleTheme} icon={theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}>
              Switch to {theme === 'dark' ? 'Light' : 'Dark'}
            </Button>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <div className="flex items-center space-x-3">
              <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-[var(--text-secondary)]">
                <Monitor size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Sidebar</p>
                <p className="text-xs text-[var(--text-secondary)]">{sidebarOpen ? 'Expanded' : 'Collapsed'}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={toggleSidebar}>
              {sidebarOpen ? 'Collapse' : 'Expand'}
            </Button>
          </div>
        </div>
      </Card>

      {/* System info */}
      <Card title="System" subtitle="Connection &amp; environment details">
        <div className="space-y-3">
          <InfoRow icon={Server} label="Backend API" value={apiUrl} />
          <InfoRow icon={Cpu} label="AI Engine" value="face_recognition (dlib)" badge="HOG" />
          <InfoRow icon={Info} label="Application" value={appName} badge="v1.0.0" />
        </div>
      </Card>
    </div>
  );
};

const InfoRow = ({ icon: Icon, label, value, badge }) => (
  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-[var(--border)]">
    <div className="flex items-center space-x-3 min-w-0">
      <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-[var(--text-secondary)]">
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">{label}</p>
        <p className="text-sm font-medium text-[var(--text-primary)] truncate">{value}</p>
      </div>
    </div>
    {badge && <Badge variant="secondary">{badge}</Badge>}
  </div>
);

export default SettingsPage;
