import { Search, Bell, Menu } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Avatar from '../Common/Avatar';
import NotificationsDropdown from './NotificationsDropdown';
import SearchResultsDropdown from './SearchResultsDropdown';
import ManagerSearchBox from './ManagerSearchBox';
import { ProfileDropdown } from './ProfileDropdown';
import TaskDetailsModal from '../Dashboard/TaskDetailsModal';
import TeammateModal from '../Dashboard/TeammateModal';
import { TaskData, taskToCardData } from '../Dashboard/TaskCard';
import { getCurrentRole } from '../../auth/authUtils';
import { useAuth } from '@hooks/useAuth';
import { useAppData } from '@hooks/useAppData';
import { useHeaderSearch } from '@hooks/useHeaderSearch';
import { useMyNotifications } from '@hooks/useMyNotifications';
import { notificationsPagePath } from '@utils/notifications';
import { formatDate } from '@utils/date';
import { mockEmployees, Employee } from '@data/mockData';

const getInitials = (name?: string): string => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

const Header = ({ onToggleMobileMenu }: HeaderProps = {}) => {
  const role = getCurrentRole();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { state, markNotificationRead, markAllNotificationsRead } = useAppData();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [selectedTaskData, setSelectedTaskData] = useState<TaskData | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTeammate, setSelectedTeammate] = useState<Employee | null>(null);
  const [isTeammateModalOpen, setIsTeammateModalOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const todayStr = formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const initials = getInitials(user?.name);
  // Addressed to this user and filtered by their notification preferences (shared with the notifications page).
  const { notifications: userNotifications, unreadCount, userId: currentUserId } = useMyNotifications();

  const {
    searchQuery, setSearchQuery, debouncedQuery, isSearchOpen, setIsSearchOpen,
    selectedSearchIndex, searchResults, handleSearchKeyDown, handleSearchResultSelect,
  } = useHeaderSearch({
    tasks: state.tasks, teammates: mockEmployees, meetings: state.meetings,
    onOpenTask: (task) => { setSelectedTaskData(taskToCardData(task)); setIsTaskModalOpen(true); },
    onOpenTeammate: (emp) => { setSelectedTeammate(emp); setIsTeammateModalOpen(true); },
    onNavigateMeeting: (m) => { if (m.link) window.open(m.link, '_blank'); else navigate('/dashboard'); },
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) setIsProfileOpen(false);
      if (notificationsRef.current && !notificationsRef.current.contains(target)) setIsNotificationsOpen(false);
      if (searchInputRef.current && !searchInputRef.current.contains(target)) setIsSearchOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
        setIsNotificationsOpen(false);
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [setIsSearchOpen]);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header ref={headerRef} className="h-[56px] bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 transition-colors">
      <div className="flex items-center gap-2 w-full max-w-sm min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="md:hidden p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition focus-visible:ring-2 focus-visible:ring-teal-primary outline-hidden shrink-0"
          aria-label="Open mobile navigation menu"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        {/* Search Bar: managers search their team's records; other roles keep the original search. */}
        {role === 'manager' ? (
          <ManagerSearchBox />
        ) : (
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (debouncedQuery.length >= 2) setIsSearchOpen(true);
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search tasks, projects, people..."
            className="w-full pl-9 pr-10 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-teal-primary/20 focus:bg-white transition-all"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center bg-white border border-gray-200 rounded px-1.5 py-0.5 pointer-events-none">
            <span className="text-[10px] font-medium text-gray-500">⌘K</span>
          </div>

          <AnimatePresence>
            {isSearchOpen && (
              <SearchResultsDropdown
                tasks={searchResults.tasks}
                teammates={searchResults.teammates}
                meetings={searchResults.meetings}
                selectedIndex={selectedSearchIndex}
                onSelect={handleSearchResultSelect}
                query={debouncedQuery}
              />
            )}
          </AnimatePresence>
        </div>
        )}
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3 sm:gap-5 shrink-0 ml-3">
        {role === 'founder' && (
          <div className="hidden md:flex items-center gap-1 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1" />
            <span className="text-[13px] font-semibold text-gray-700">Nimbus Technologies</span>
          </div>
        )}
        <div className="text-[13px] text-gray-500 font-medium hidden md:block">
          {todayStr}
        </div>
        
        <div className="flex items-center gap-3 text-gray-400">

          {/* Notifications Dropdown Trigger */}
          <div className="relative" ref={notificationsRef}>
            <button
              aria-label="View notifications"
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen);
                setIsProfileOpen(false);
              }}
              aria-expanded={isNotificationsOpen}
              className="relative p-1 hover:text-gray-600 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-primary rounded-lg"
            >
              <Bell size={18} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 border-2 border-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {isNotificationsOpen && (
                <NotificationsDropdown
                  notifications={userNotifications}
                  unreadCount={unreadCount}
                  onClose={() => setIsNotificationsOpen(false)}
                  onMarkRead={markNotificationRead}
                  onMarkAllRead={() => markAllNotificationsRead(currentUserId)}
                  viewAllPath={notificationsPagePath(user?.role)}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            aria-label="User profile menu"
            aria-expanded={isProfileOpen}
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotificationsOpen(false);
            }}
            className="flex items-center outline-hidden focus:ring-2 focus:ring-teal-primary/30 rounded-full"
          >
            <Avatar src={user?.avatar} initials={initials} size="sm" />
          </button>

          <ProfileDropdown
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            onLogout={handleLogout}
            basePath={role === 'manager' ? '/manager' : '/dashboard'}
          />
        </div>
      </div>

      {/* Modals opened via Search Results */}
      <TaskDetailsModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        task={selectedTaskData}
      />
      <TeammateModal
        isOpen={isTeammateModalOpen}
        onClose={() => setIsTeammateModalOpen(false)}
        teammate={selectedTeammate}
      />
    </header>
  );
};

export default Header;
