import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen relative bg-gray-50 text-gray-900" style={{ zIndex: 1 }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <Header onMenuToggle={() => setSidebarOpen(prev => !prev)} />
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto max-w-7xl w-full mx-auto box-border">
          <div className="animate-[pageIn_0.3s_ease]">
            <Outlet />
          </div>
        </main>
      </div>
      <style>{`
        @keyframes pageIn {
          from { opacity:0; transform:translateY(10px); }
          to { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </div>
  );
}