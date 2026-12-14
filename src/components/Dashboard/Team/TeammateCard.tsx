import React from 'react';
import { Mail, MessageSquare } from 'lucide-react';
import Avatar from '@components/Common/Avatar';

export interface TeammateInfo {
  id: string;
  name: string;
  role: string;
  email: string;
  department: string;
  status: 'Online' | 'Away' | 'Offline';
  avatarInitials: string;
  avatar?: string;
  bio?: string;
  skills?: string[];
  phone?: string;
}

interface TeammateCardProps {
  teammate: TeammateInfo;
  onClick: () => void;
  onMessage: (e: React.MouseEvent) => void;
}

const statusConfig = {
  Online: { bg: 'bg-emerald-500', text: 'Online', pill: 'text-emerald-700 bg-emerald-50' },
  Away: { bg: 'bg-amber-500', text: 'Away', pill: 'text-amber-700 bg-amber-50' },
  Offline: { bg: 'bg-gray-400', text: 'Offline', pill: 'text-gray-500 bg-gray-100' },
};

export const TeammateCard: React.FC<TeammateCardProps> = ({
  teammate,
  onClick,
  onMessage,
}) => {
  const conf = statusConfig[teammate.status] || statusConfig.Offline;

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs hover:border-teal-primary/60 hover:shadow-sm transition cursor-pointer flex flex-col justify-between group"
    >
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className="relative">
            <Avatar
              src={teammate.avatar}
              initials={teammate.avatarInitials}
              size="lg"
            />
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${conf.bg}`}
              title={`Status: ${teammate.status}`}
            />
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${conf.pill}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${conf.bg}`} />
            {conf.text}
          </span>
        </div>

        <h3 className="text-sm font-bold text-gray-900 group-hover:text-teal-primary transition-colors">
          {teammate.name}
        </h3>
        <p className="text-xs text-teal-primary font-medium">{teammate.role}</p>

        <p className="text-xs text-gray-400 mt-2 flex items-center gap-1.5 truncate">
          <Mail size={13} className="shrink-0" />
          <span className="truncate">{teammate.email}</span>
        </p>

        {teammate.bio && (
          <p className="text-xs text-gray-500 mt-2.5 line-clamp-2 leading-relaxed">
            {teammate.bio}
          </p>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
        <span className="text-[11px] font-medium text-gray-400">
          {teammate.department}
        </span>

        <button
          type="button"
          onClick={onMessage}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 text-teal-primary hover:bg-teal-primary hover:text-white transition shadow-2xs"
          title={`Send message to ${teammate.name}`}
        >
          <MessageSquare size={13} />
          Message
        </button>
      </div>
    </div>
  );
};

