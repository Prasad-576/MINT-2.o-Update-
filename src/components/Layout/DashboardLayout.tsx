import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ErrorBoundary from '../Common/ErrorBoundary';

const DashboardLayout = () => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-canvas text-gray-900 font-sans transition-colors">
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />
      <div className="flex-1 md:ml-[220px] flex flex-col min-h-screen min-w-0">
        <Header onToggleMobileMenu={() => setIsMobileSidebarOpen((prev) => !prev)} />
        <main className="flex-1 px-4 py-4 md:px-8 md:py-6 overflow-x-hidden">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
