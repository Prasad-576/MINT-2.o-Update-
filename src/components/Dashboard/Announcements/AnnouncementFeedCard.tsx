import React from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, Pin, ArrowRight } from 'lucide-react';
import { Announcement } from '../../../types/announcement';
import { formatRelativeTime } from '@utils/date';

interface AnnouncementFeedCardProps {
  announcements: Announcement[];
}

export const AnnouncementFeedCard: React.FC<AnnouncementFeedCardProps> = ({ announcements }) => {
  // Sort pinned first, then newest
  const sorted = [...announcements].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const latestThree = sorted.slice(0, 3);

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs mb-8">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-primary/10 text-teal-primary flex items-center justify-center">
            <Megaphone size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">Company Announcements</h3>
            <p className="text-xs text-gray-400">Official updates and team broadcasts</p>
          </div>
        </div>

        <Link
          to="/dashboard/announcements"
          className="text-xs font-semibold text-teal-primary hover:text-teal-hover inline-flex items-center gap-1"
        >
          View all
          <ArrowRight size={13} />
        </Link>
      </div>

      <div className="divide-y divide-gray-100">
        {latestThree.map((item) => (
          <div key={item.id} className="py-3 first:pt-0 last:pb-0 group">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 min-w-0">
                {item.isPinned && (
                  <span
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0"
                    title="Pinned announcement"
                  >
                    <Pin size={10} className="rotate-45 fill-amber-700" />
                    Pinned
                  </span>
                )}
                <h4 className="text-xs font-bold text-gray-900 truncate group-hover:text-teal-primary transition-colors">
                  {item.title}
                </h4>
              </div>

              <span className="text-[11px] text-gray-400 shrink-0">
                {formatRelativeTime(item.createdAt)}
              </span>
            </div>

            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
              {item.content}
            </p>

            <div className="flex items-center gap-2 mt-1.5 text-[11px] text-gray-400">
              <span className="font-medium text-gray-600">{item.authorName}</span>
              <span>•</span>
              <span>{item.authorRole}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
