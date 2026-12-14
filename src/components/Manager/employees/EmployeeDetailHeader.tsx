import { useNavigate } from 'react-router-dom';
import { Mail, Phone, CalendarDays, ClipboardPlus, MessageSquare, Award } from 'lucide-react';
import Avatar from '@components/Common/Avatar';
import Button from '@components/Common/Button';
import WorkloadChip from '../WorkloadChip';
import { Employee } from '../../../types/people';
import { Workload } from '@utils/workload';
import { formatDate } from '@utils/date';

interface Props {
  employee: Employee;
  workload: Workload;
  onGiveKudos: () => void;
}

const EmployeeDetailHeader = ({ employee: e, workload, onGiveKudos }: Props) => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-4">
      <Avatar initials={e.avatarInitials} size="lg" className="bg-teal-primary/10 text-teal-hover font-bold" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold text-gray-900">{e.name}</h1>
          <WorkloadChip level={workload.level} score={workload.score} />
        </div>
        <p className="text-[13px] text-gray-600">{e.role}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-[12px] text-gray-500">
          <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1 hover:text-teal-primary rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><Mail size={12} aria-hidden="true" />{e.email}</a>
          <a href={`tel:${e.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 hover:text-teal-primary rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><Phone size={12} aria-hidden="true" />{e.phone}</a>
          <span className="inline-flex items-center gap-1"><CalendarDays size={12} aria-hidden="true" />Joined {formatDate(`${e.joinDate}T00:00:00`)}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate(`/manager/assign?employee=${e.id}`)} className="text-[12px] gap-1.5"><ClipboardPlus size={14} aria-hidden="true" /> Assign task</Button>
        <Button variant="outline" onClick={() => navigate(`/manager/messages?to=${e.id}`)} className="text-[12px] gap-1.5"><MessageSquare size={14} aria-hidden="true" /> Message</Button>
        <Button variant="outline" onClick={onGiveKudos} className="text-[12px] gap-1.5"><Award size={14} aria-hidden="true" /> Give kudos</Button>
      </div>
    </div>
  );
};

export default EmployeeDetailHeader;
