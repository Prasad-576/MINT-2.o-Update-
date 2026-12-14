import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { ActivityItem } from '@hooks/useManagerDashboard';
import { formatRelativeTime } from '@utils/date';

/** The last ten events across the team. */
const RecentActivityFeed = ({ items }: { items: ActivityItem[] }) => (
  <section aria-labelledby="activity-heading" className="bg-white rounded-xl border border-gray-200/80 p-4 shadow-xs">
    <div className="flex items-center gap-2 mb-3">
      <Activity size={16} className="text-teal-primary" aria-hidden="true" />
      <h2 id="activity-heading" className="text-sm font-bold text-gray-900">Recent activity</h2>
    </div>
    {items.length === 0 ? (
      <p className="text-[12px] text-gray-500">No team activity yet.</p>
    ) : (
      <ol className="space-y-0.5">
        {items.map((i) => {
          const body = (
            <>
              <span className="block text-[12px] text-gray-800 leading-snug">{i.text}</span>
              <span className="block text-[11px] text-gray-500 truncate">
                {i.detail ? `${i.detail} · ` : ''}
                <time dateTime={i.at}>{formatRelativeTime(i.at)}</time>
              </span>
            </>
          );
          return (
            <li key={i.id} className="border-l-2 border-gray-100 pl-3">
              {i.href ? (
                <Link to={i.href} className="block py-1.5 rounded hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">{body}</Link>
              ) : (
                <div className="py-1.5">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    )}
  </section>
);

export default RecentActivityFeed;
