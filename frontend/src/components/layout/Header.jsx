import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sun, Moon, Radio, Bell } from 'lucide-react';
import useUiStore from '../../store/uiStore';
import useSessionStore from '../../store/sessionStore';

const Header = () => {
  const { toggleSidebar, theme, toggleTheme } = useUiStore();
  const { activeSession, checkActiveSession } = useSessionStore();

  useEffect(() => {
    checkActiveSession();
    
    // Poll for active session every 30 seconds
    const interval = setInterval(() => {
      checkActiveSession();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [checkActiveSession]);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 border-b border-[var(--border)] bg-[var(--bg-sidebar)]/85 backdrop-blur-md">
      {/* Left side: Sidebar Toggle & Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[var(--text-primary)] transition-colors"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold hidden md:block text-[var(--text-primary)]">
          Attendance Portal
        </h1>
      </div>

      {/* Center/Right: Live Session Indicator */}
      <div className="flex items-center space-x-4">
        {activeSession && (
          <Link
            to="/live"
            className="flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 pulse-box"
          >
            <Radio size={14} className="animate-pulse" />
            <span className="max-w-[150px] truncate hidden sm:inline">
              Live: {activeSession.title}
            </span>
            <span className="sm:hidden">Live</span>
          </Link>
        )}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[var(--text-primary)] transition-colors"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <button className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[var(--text-primary)] transition-colors relative">
          <Bell size={20} />
          {activeSession && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
