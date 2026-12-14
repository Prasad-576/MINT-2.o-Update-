import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '@components/Common/PageTransition';
import { Search, Users } from 'lucide-react';
import { TeammateCard, TeammateInfo } from '@components/Dashboard/Team/TeammateCard';
import { TeammateDetailModal } from '@components/Dashboard/Team/TeammateDetailModal';
import { useAuth } from '@hooks/useAuth';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useAppData } from '@hooks/useAppData';

export const TeamPage: React.FC = () => {
  useDocumentTitle('Team Directory');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeammate, setSelectedTeammate] = useState<TeammateInfo | null>(null);
  const { state } = useAppData();

  // The user's department colleagues plus their manager, from the shared roster.
  // Online status is sample data (sampleOnline), not real presence.
  const teammates = useMemo<TeammateInfo[]>(() => {
    const deptId = user?.departmentId;
    if (!deptId) return [];
    const deptName = state.departments.find((d) => d.id === deptId)?.name ?? '';
    const manager = state.managers.find((m) => m.departmentId === deptId);
    const people: TeammateInfo[] = state.employees
      .filter((e) => e.departmentId === deptId)
      .map((e) => ({
        id: e.id,
        name: e.name,
        role: e.role,
        email: e.email,
        department: deptName,
        status: e.sampleOnline ? 'Online' : 'Offline',
        avatarInitials: e.avatarInitials,
        phone: e.phone,
      }));
    if (manager) {
      people.unshift({
        id: manager.id,
        name: manager.name,
        role: manager.title,
        email: manager.email,
        department: deptName,
        status: 'Online',
        avatarInitials: manager.avatarInitials,
        phone: manager.phone,
      });
    }
    return people;
  }, [state.employees, state.managers, state.departments, user?.departmentId]);

  // Filter out self and match search query
  const filteredTeammates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return teammates.filter((m) => {
      if (m.id === user?.employeeId) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.skills?.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [teammates, searchQuery, user?.employeeId]);

  const handleMessage = (teammateId: string) => {
    setSelectedTeammate(null);
    navigate(`/dashboard/messages?to=${teammateId}`);
  };

  return (
    <PageTransition>
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Team Directory</h1>
            <p className="text-sm text-gray-500 mt-1">
              Colleagues in your department ({user?.department ?? ''}).
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teammates by name or role..."
              className="w-full text-xs rounded-xl border border-gray-300 pl-9 pr-3 py-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
            />
          </div>
        </div>

        {/* Teammates Grid */}
        {filteredTeammates.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200/80 p-12 text-center text-gray-500">
            <Users size={32} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm font-semibold">No teammates found</p>
            <p className="text-xs text-gray-400 mt-1">Try adjusting your search keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTeammates.map((teammate) => (
              <TeammateCard
                key={teammate.id}
                teammate={teammate}
                onClick={() => setSelectedTeammate(teammate)}
                onMessage={(e) => {
                  e.stopPropagation();
                  handleMessage(teammate.id);
                }}
              />
            ))}
          </div>
        )}

        {/* Modal */}
        <TeammateDetailModal
          isOpen={Boolean(selectedTeammate)}
          onClose={() => setSelectedTeammate(null)}
          teammate={selectedTeammate}
          onMessage={handleMessage}
        />
      </div>
    </PageTransition>
  );
};

export default TeamPage;

