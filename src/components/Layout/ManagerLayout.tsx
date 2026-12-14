import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ManagerSidebar from './ManagerSidebar';
import Header from './Header';
import ErrorBoundary from '../Common/ErrorBoundary';
import { PageSkeleton } from '../Common/Skeleton';
import ManagerAssistantWidget from '../Manager/ManagerAssistantWidget';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';

/** Short simulated load on each page change, until the backend gives real loading states. */
const SKELETON_MS = 250;

const ManagerLayout = () => {
  const { dispatch } = useAppData();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const [readyPath, setReadyPath] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setReadyPath(pathname), SKELETON_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);
  const loading = readyPath !== pathname;

  // Data-driven manager notifications (a team member's week ended: timesheet ready).
  useEffect(() => {
    dispatch({ type: 'SYNC_MANAGER_NOTIFICATIONS', payload: user });
  }, [dispatch, user]);

  return (
    <div className="manager-shell flex min-h-screen overflow-x-clip bg-canvas font-sans">
      <a
        href="#manager-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-white focus:text-teal-primary focus:shadow-lg text-[13px] font-semibold"
      >
        Skip to content
      </a>
      <ManagerSidebar isMobileOpen={drawerOpen} onCloseMobile={closeDrawer} />
      <div className="manager-content flex-1 min-w-0 md:ml-[220px] flex flex-col min-h-screen">
        <Header onToggleMobileMenu={() => setDrawerOpen((v) => !v)} />
        <main id="manager-main" tabIndex={-1} className="relative flex-1 min-w-0 px-4 py-4 md:px-8 md:py-6 overflow-x-hidden focus:outline-none">
          {/* resetKey clears a caught error when the manager moves to another page. */}
          <ErrorBoundary homeHref="/manager" resetKey={pathname}>
            {loading ? <PageSkeleton /> : <Outlet />}
          </ErrorBoundary>
        </main>
      </div>
      <ManagerAssistantWidget />
    </div>
  );
};

export default ManagerLayout;
