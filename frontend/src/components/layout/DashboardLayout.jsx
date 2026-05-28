import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import useUiStore from '../../store/uiStore';
import Toast from '../ui/Toast';

const DashboardLayout = () => {
  const { initTheme, sidebarOpen } = useUiStore();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Toast Notification Container */}
      <Toast />

      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main app panel */}
      <div 
        className={`flex flex-col min-h-screen transition-all duration-300 ${
          sidebarOpen ? 'md:pl-64' : 'pl-0'
        }`}
      >
        <Header />
        
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
