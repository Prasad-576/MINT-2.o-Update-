import React from 'react';
import { Pin, Calendar, Tag } from 'lucide-react';
import { Announcement } from '../../../types/announcement';
import { formatDate } from '@utils/date';
import Avatar from '@components/Common/Avatar';

interface AnnouncementItemProps {
  announcement: Announcement;
}

export const AnnouncementItem: React.FC<AnnouncementItemProps> = ({ announcement }) => {
  const getInitials = (n: string) => {
    const parts = n.split(' ');
    return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : n.substring(0, 2).toUpperCase();
  };

  const formattedDate = formatDate(new Date(announcement.createdAt), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-xs hover:border-teal-primary/40 transition">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-gray-100">
        <div className="flex items-center gap-2 flex-wrap">
          {announcement.isPinned && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
              <Pin size={11} className="rotate-45 fill-amber-700" />
              Pinned Announcement
            </span>
          )}

          {announcement.category && (
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
              {announcement.category}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Calendar size={13} />
          <span>{formattedDate}</span>
        </div>
      </div>

      <h2 className="text-base font-bold text-gray-900 mb-2">
        {announcement.title}
      </h2>

      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line mb-4">
        {announcement.content}
      </p>

      {/* Author and Tags Footer */}
      <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Avatar
            src={announcement.authorAvatar}
            initials={getInitials(announcement.authorName)}
            size="sm"
          />
          <div>
            <h4 className="text-xs font-bold text-gray-900">{announcement.authorName}</h4>
            <p className="text-[11px] text-gray-400">{announcement.authorRole}</p>
          </div>
        </div>

        {announcement.tags && announcement.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <Tag size={12} className="text-gray-400" />
            {announcement.tags.map((t: string) => (
              <span
                key={t}
                className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};
