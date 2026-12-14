import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  MessageSquare, 
  Users, 
  CalendarClock, 
  CalendarCheck,
  Megaphone,
  User as UserIcon, 
  Settings, 
  LogOut,
  X 
} from 'lucide-react';
import tarkaLogo from '@assets/Tarka logo.png';
import { motion } from 'framer-motion';
import { useAuth } from '@hooks/useAuth';
import { useTasks } from '@hooks/useTasks';
import { useMessaging } from '@hooks/useMessaging';

interface SidebarLinkItem {
  name: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
}

interface SidebarProps {
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const getInitials = (name?: string): string => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Sidebar = ({ isMobileOpen = false, onCloseMobile }: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, employee, logout } = useAuth();
  const { statusCounts } = useTasks();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const { unread: unreadMessagesCount } = useMessaging();

  const workspaceLinks: SidebarLinkItem[] = [
    { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard' },
    {
      name: 'My Tasks',
      icon: <CheckSquare size={18} />,
      path: '/dashboard/tasks',
      badge: statusCounts.active > 0 ? statusCounts.active : undefined,
    },
    {
      name: 'Messages',
      icon: <MessageSquare size={18} />,
      path: '/dashboard/messages',
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
    },
    {
      name: 'Announcements',
      icon: <Megaphone size={18} />,
      path: '/dashboard/announcements',
    },
  ];

  const peopleLinks: SidebarLinkItem[] = [
    { name: 'Team', icon: <Users size={18} />, path: '/dashboard/team' },
    { name: 'Attendance', icon: <CalendarCheck size={18} />, path: '/dashboard/attendance' },
    { name: 'Leave Requests', icon: <CalendarClock size={18} />, path: '/dashboard/leave' },
    { name: 'Profile', icon: <UserIcon size={18} />, path: '/dashboard/profile' },
    { name: 'Settings', icon: <Settings size={18} />, path: '/dashboard/settings' },
  ];

  const renderLinks = (links: SidebarLinkItem[]) => {
    return links.map((link) => {
      const isActive =
        link.path === '/dashboard'
          ? location.pathname === '/dashboard'
          : location.pathname === link.path || location.pathname.startsWith(`${link.path}/`);

      return (
        <NavLink
          key={link.name}
          to={link.path}
          onClick={onCloseMobile}
          className="relative flex items-center justify-between px-3 py-1.5 mb-0.5 rounded-md text-[13px] outline-none z-10"
        >
          {isActive && (
            <motion.div
              layoutId="sidebar-active"
              className="absolute inset-0 bg-teal-primary/5 rounded-md -z-10"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          )}
          <motion.div 
            whileHover={{ x: 2 }}
            className={`flex items-center gap-2.5 z-10 transition-colors ${
              isActive ? 'text-teal-primary font-medium' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {link.icon}
            <span>{link.name}</span>
          </motion.div>
          {link.badge !== undefined && (
            <span className="bg-teal-primary text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md z-10">
              {link.badge}
            </span>
          )}
        </NavLink>
      );
    });
  };

  const userDisplayName = user?.name || 'User';
  const userInitials = employee?.avatarInitials || getInitials(user?.name);
  const userSubtitle = employee?.role || 'Team Member';

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-2xs transition-opacity"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`w-[220px] h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0 overflow-y-auto z-50 transition-all duration-200 ease-in-out ${
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Logo Area */}
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <img src={tarkaLogo} alt="MINT Logo" className="w-5 h-5 object-contain" />
            <span className="text-base font-bold text-gray-900">MINT</span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1 text-gray-400 hover:text-gray-700 rounded-lg"
            aria-label="Close sidebar menu"
          >
            <X size={18} />
          </button>
        </div>

      {/* User Profile */}
      <div className="px-4 mb-6">
        <div className="flex items-center gap-2.5 p-2 bg-gray-50 rounded-xl">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-teal-primary text-white flex items-center justify-center font-medium text-xs shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} alt={userDisplayName} className="w-full h-full object-cover" />
            ) : (
              userInitials
            )}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-[13px] font-semibold text-gray-900 leading-tight truncate">
              {userDisplayName}
            </h4>
            <p className="text-[11px] text-gray-500 truncate">{userSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3">
        <div className="mb-6">
          <h5 className="px-3 text-[11px] font-semibold text-gray-400 mb-2 tracking-wider uppercase">Workspace</h5>
          <nav>{renderLinks(workspaceLinks)}</nav>
        </div>

        <div>
          <h5 className="px-3 text-[11px] font-semibold text-gray-400 mb-2 tracking-wider uppercase">People</h5>
          <nav>{renderLinks(peopleLinks)}</nav>
        </div>
      </div>

      <div className="p-3 mt-auto">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2 w-full text-[13px] text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;
