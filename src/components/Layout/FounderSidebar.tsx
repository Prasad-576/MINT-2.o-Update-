import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  CheckSquare, 
  LayoutList,
  ClipboardCheck,
  Briefcase,
  Grid,
  UserCheck,
  Users,
  Clock,
  BarChart,
  Star,
  Calendar,
  MessageSquare,
  FileText,
  PieChart,
  Settings,
  LogOut
} from 'lucide-react';
import tarkaLogo from '../../assets/Tarka logo.png';
import { authService } from '../../auth/authService';
import { motion } from 'framer-motion';
import { useFounderApprovals } from '@hooks/useFounderApprovals';

const FounderSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Live count of forwarded submissions waiting for sign-off.
  const approvalsCount = useFounderApprovals().items.length;

  const handleLogout = async () => {
    await authService.logout();
    navigate('/');
  };
  
  const workspaceLinks = [
    { name: 'My Tasks', icon: <CheckSquare size={18} />, path: '/founder', badge: 3 },
    { name: 'Company Tasks', icon: <LayoutList size={18} />, path: '/founder/company-tasks' },
    { name: 'Task Approvals', icon: <ClipboardCheck size={18} />, path: '/founder/approvals', badge: approvalsCount > 0 ? approvalsCount : undefined },
    { name: 'Projects', icon: <Briefcase size={18} />, path: '/founder/projects' },
    { name: 'Departments', icon: <Grid size={18} />, path: '/founder/departments' },
  ];

  const peopleLinks = [
    { name: 'Managers', icon: <UserCheck size={18} />, path: '/founder/managers' },
    { name: 'Employees', icon: <Users size={18} />, path: '/founder/employees' },
    { name: 'Attendance', icon: <Clock size={18} />, path: '/founder/attendance' },
  ];

  const insightsLinks = [
    { name: 'Analytics', icon: <BarChart size={18} />, path: '/founder/analytics' },
    { name: 'Performance', icon: <Star size={18} />, path: '/founder/performance' },
    { name: 'Calendar', icon: <Calendar size={18} />, path: '/founder/calendar' },
    { name: 'Messages', icon: <MessageSquare size={18} />, path: '/founder/messages', badge: 11 },
    { name: 'Documents', icon: <FileText size={18} />, path: '/founder/documents' },
    { name: 'Reports', icon: <PieChart size={18} />, path: '/founder/reports' },
    { name: 'Company Settings', icon: <Settings size={18} />, path: '/founder/settings' },
  ];

  interface FounderSidebarLink {
    name: string;
    icon: React.ReactNode;
    path: string;
    badge?: number;
  }

  const renderLinks = (links: FounderSidebarLink[]) => {
    return links.map((link) => {
      const isActive = link.path === '/founder' 
        ? location.pathname === '/founder' 
        : location.pathname.startsWith(link.path);

      return (
        <NavLink
          key={link.name}
          to={link.path}
          className="relative flex items-center justify-between px-3 py-1.5 mb-0.5 rounded-md text-[13px] outline-none z-10"
        >
          {isActive && (
            <motion.div
              layoutId="founder-sidebar-active"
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
          {link.badge && (
            <span className="bg-teal-primary text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md z-10">
              {link.badge}
            </span>
          )}
        </NavLink>
      );
    });
  };

  return (
    <aside className="w-[220px] h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0 overflow-y-auto custom-scrollbar">
      {/* Logo Area */}
      <div className="flex items-center gap-2 px-5 py-4">
        <img src={tarkaLogo} alt="MINT Logo" className="w-5 h-5 object-contain" />
        <span className="text-base font-bold text-gray-900">MINT</span>
      </div>

      {/* User Profile */}
      <div className="px-4 mb-6">
        <div className="flex items-center gap-2.5 p-2 bg-gray-50 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-teal-primary text-white flex items-center justify-center font-medium text-xs">
            DK
          </div>
          <div>
            <h4 className="text-[13px] font-semibold text-gray-900 leading-tight">David Kim</h4>
            <p className="text-[11px] text-gray-500">Founder & CEO</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3">
        <div className="mb-6">
          <nav>{renderLinks(workspaceLinks)}</nav>
        </div>

        <div className="mb-6">
          <h5 className="px-3 text-[11px] font-semibold text-gray-400 mb-2 tracking-wider uppercase">People</h5>
          <nav>{renderLinks(peopleLinks)}</nav>
        </div>
        
        <div className="mb-6">
          <h5 className="px-3 text-[11px] font-semibold text-gray-400 mb-2 tracking-wider uppercase">Insights</h5>
          <nav>{renderLinks(insightsLinks)}</nav>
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
  );
};

export default FounderSidebar;
