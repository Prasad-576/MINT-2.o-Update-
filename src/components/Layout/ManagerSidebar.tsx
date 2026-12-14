import React, { useEffect, useMemo, useRef } from 'react';
import { useApprovals } from '@hooks/useApprovals';
import { useMessaging } from '@hooks/useMessaging';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  PlusSquare, 
  Users, 
  ClipboardCheck, 
  CheckCircle2,
  Clock, 
  Calendar as CalendarIcon,
  FileText, 
  BarChart, 
  MessageSquare,
  Megaphone,
  User as UserIcon,
  Settings as SettingsIcon,
  LogOut,
  X,
} from 'lucide-react';
import tarkaLogo from '../../assets/Tarka logo.png';
import { useAuth } from '@hooks/useAuth';
import { useAppData } from '@hooks/useAppData';
import { useTeam } from '@hooks/useTeam';
import { initialsOf } from '@utils/people';
import { motion } from 'framer-motion';

interface ManagerSidebarLink {
  name: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
}

interface ManagerSidebarProps {
  /** Below 768 px the sidebar is a slide-in drawer. */
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const ManagerSidebar = ({ isMobileOpen = false, onCloseMobile }: ManagerSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Close the drawer after navigating.
  useEffect(() => {
    onCloseMobile?.();
  }, [location.pathname, location.search, onCloseMobile]);

  // Drawer open: move focus into it, close on Escape.
  useEffect(() => {
    if (!isMobileOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isMobileOpen, onCloseMobile]);
  const { user, logout } = useAuth();
  const { state } = useAppData();
  const { teamSubmissions, currentManager, currentDepartment } = useTeam();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const managerId = user?.employeeId;

  // Badges computed from the store. Reviews and approvals cover direct reports only.
  // My Tasks counts the manager's own tasks, which are not part of teamTasks.
  const myTasksCount = useMemo(() => {
    if (!managerId) return 0;
    return state.tasks.filter(
      (t) => t.assigneeId === managerId && t.status !== 'Completed' && t.status !== 'Approved'
    ).length;
  }, [state.tasks, managerId]);

  const reviewsCount = useMemo(
    () => teamSubmissions.filter((s) => s.status === 'Waiting Review').length,
    [teamSubmissions]
  );

  // Leave + timesheets + extension requests, the same total the approvals hub shows.
  const approvalsCount = useApprovals().counts.total;
  const { unread: unreadMessages } = useMessaging();

  const workspaceLinks: ManagerSidebarLink[] = [
    { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/manager' },
    {
      name: 'My Tasks',
      icon: <CheckSquare size={18} />,
      path: '/manager/tasks',
      badge: myTasksCount > 0 ? myTasksCount : undefined,
    },
    { name: 'Assign Tasks', icon: <PlusSquare size={18} />, path: '/manager/assign' },
    {
      name: 'Task Reviews',
      icon: <ClipboardCheck size={18} />,
      path: '/manager/reviews',
      badge: reviewsCount > 0 ? reviewsCount : undefined,
    },
    {
      name: 'Approvals',
      icon: <CheckCircle2 size={18} />,
      path: '/manager/approvals',
      badge: approvalsCount > 0 ? approvalsCount : undefined,
    },
  ];

  const operationsLinks: ManagerSidebarLink[] = [
    { name: 'Department Employees', icon: <Users size={18} />, path: '/manager/employees' },
    { name: 'Attendance', icon: <Clock size={18} />, path: '/manager/attendance' },
    { name: 'Calendar', icon: <CalendarIcon size={18} />, path: '/manager/calendar' },
    { name: 'Reports', icon: <BarChart size={18} />, path: '/manager/reports' },
    { name: 'Documents', icon: <FileText size={18} />, path: '/manager/documents' },
  ];

  const communicationLinks: ManagerSidebarLink[] = [
    { name: 'Messages', icon: <MessageSquare size={18} />, path: '/manager/messages', badge: unreadMessages > 0 ? unreadMessages : undefined },
    { name: 'Announcements', icon: <Megaphone size={18} />, path: '/manager/announcements' },
    { name: 'Profile', icon: <UserIcon size={18} />, path: '/manager/profile' },
    { name: 'Settings', icon: <SettingsIcon size={18} />, path: '/manager/settings' },
  ];

  const renderLinks = (links: ManagerSidebarLink[]) => {
    return links.map((link) => {
      // Fix active matching: exact match for root '/manager', exact or sub-path prefix for nested
      const isActive = link.path === '/manager' 
        ? location.pathname === '/manager' 
        : location.pathname === link.path || location.pathname.startsWith(`${link.path}/`);

      return (
        <NavLink
          key={link.name}
          to={link.path}
          end={link.path === '/manager'}
          aria-label={link.badge ? `${link.name}, ${link.badge} pending` : undefined}
          className="relative flex items-center justify-between px-3 py-2 md:py-1.5 mb-0.5 rounded-md text-[13px] outline-none z-10"
        >
          {isActive && (
            <motion.div
              layoutId="manager-sidebar-active"
              className="absolute inset-0 bg-teal-primary/5 rounded-md -z-10"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          )}
          <motion.div 
            whileHover={{ x: 2 }}
            className={`flex items-center gap-2.5 z-10 transition-colors ${
              isActive
                ? 'text-teal-primary font-medium'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span aria-hidden="true">{link.icon}</span>
            <span>{link.name}</span>
          </motion.div>
          {link.badge !== undefined && link.badge > 0 && (
            <span aria-hidden="true" className="bg-teal-primary text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md z-10">
              {link.badge}
            </span>
          )}
        </NavLink>
      );
    });
  };

  const displayName = user?.name ?? '';
  const displayRole = currentManager?.title ?? (currentDepartment ? `${currentDepartment.name} Manager` : 'Manager');

  return (
    <>
    {isMobileOpen && (
      <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onCloseMobile} aria-hidden="true" />
    )}
    <aside
      aria-label="Manager navigation"
      className={`w-[260px] md:w-[220px] max-w-[85vw] h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0 overflow-y-auto z-50 md:z-40 transition-transform duration-200 ease-in-out ${
        isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0 invisible md:visible'
      }`}
    >
      {/* Logo Area */}
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <img src={tarkaLogo} alt="" className="w-5 h-5 object-contain" />
          <span className="text-base font-bold text-gray-900">MINT</span>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onCloseMobile}
          className="md:hidden p-1.5 text-gray-500 hover:text-gray-800 rounded-lg"
          aria-label="Close navigation menu"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {/* User Profile */}
      <div className="px-4 mb-4">
        <div className="flex items-center gap-2.5 p-2 bg-gray-50 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-teal-primary text-white flex items-center justify-center font-medium text-xs shrink-0">
            {currentManager?.avatarInitials ?? initialsOf(displayName)}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-[13px] font-semibold text-gray-900 leading-tight truncate">
              {displayName}
            </h4>
            <p className="text-[11px] text-gray-500 truncate">{displayRole}</p>
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 px-3 space-y-4">
        <div>
          <h5 className="px-3 text-[11px] font-semibold text-gray-400 mb-1.5 tracking-wider uppercase">
            Workspace
          </h5>
          <nav aria-label="Workspace">{renderLinks(workspaceLinks)}</nav>
        </div>

        <div>
          <h5 className="px-3 text-[11px] font-semibold text-gray-400 mb-1.5 tracking-wider uppercase">
            Operations
          </h5>
          <nav aria-label="Operations">{renderLinks(operationsLinks)}</nav>
        </div>

        <div>
          <h5 className="px-3 text-[11px] font-semibold text-gray-400 mb-1.5 tracking-wider uppercase">
            Account
          </h5>
          <nav aria-label="Account">{renderLinks(communicationLinks)}</nav>
        </div>
      </div>

      <div className="p-3 mt-auto border-t border-gray-100">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2 w-full text-[13px] text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
    </>
  );
};

export default ManagerSidebar;
