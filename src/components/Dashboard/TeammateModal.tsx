import Modal from '../Common/Modal';
import Avatar from '../Common/Avatar';
import Badge from '../Common/Badge';
import { Employee, mockDepartments } from '../../data/mockData';
import { CheckSquare, CheckCircle, Clock } from 'lucide-react';

interface TeammateModalProps {
  isOpen: boolean;
  onClose: () => void;
  teammate: Employee | null;
}

const TeammateModal = ({ isOpen, onClose, teammate }: TeammateModalProps) => {
  if (!teammate) return null;

  const department = mockDepartments.find((d) => d.id === teammate.departmentId);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Teammate Profile" maxWidth="max-w-md">
      <div className="p-6">
        <div className="flex items-center gap-4 mb-5 pb-4 border-b border-gray-100">
          <Avatar
            initials={teammate.avatarInitials}
            size="lg"
            className="bg-teal-primary text-white font-bold text-lg"
          />
          <div>
            <h3 className="text-base font-bold text-gray-900 leading-tight">{teammate.name}</h3>
            <p className="text-xs text-gray-500 mb-1">{teammate.role}</p>
            <Badge color="blue" className="bg-teal-primary/10 text-teal-hover">
              {department?.name || 'Department'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center mb-6">
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-6 h-6 rounded-md bg-teal-primary/10 text-teal-primary flex items-center justify-center mx-auto mb-1">
              <CheckSquare size={14} />
            </div>
            <p className="text-base font-bold text-gray-900">{teammate.activeTasks}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Active</p>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-6 h-6 rounded-md bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-1">
              <CheckCircle size={14} />
            </div>
            <p className="text-base font-bold text-gray-900">{teammate.completedTasks}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Done</p>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-6 h-6 rounded-md bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-1">
              <Clock size={14} />
            </div>
            <p className="text-base font-bold text-gray-900">{teammate.onTimePerformance}%</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">On Time</p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default TeammateModal;

