import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserIcon, Settings, LogOut } from 'lucide-react';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  /** Route prefix for the profile and settings pages, e.g. /dashboard or /manager. */
  basePath?: string;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  onLogout,
  basePath = '/dashboard',
}) => {
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.15 }}
          className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50 overflow-hidden"
        >
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`${basePath}/profile`);
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <UserIcon size={16} className="text-gray-400" />
            Profile
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`${basePath}/settings`);
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Settings size={16} className="text-gray-400" />
            Settings
          </button>
          <div className="h-px bg-gray-100 my-1.5" />
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
            Log out
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

