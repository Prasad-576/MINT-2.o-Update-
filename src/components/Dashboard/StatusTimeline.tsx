import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { SubmissionHistoryItem } from '../../types/submission';
import { formatDate, formatTime } from '@utils/date';

interface StatusTimelineProps {
  history: SubmissionHistoryItem[];
  fallbackDate?: string;
}

const StatusTimeline = ({ history, fallbackDate }: StatusTimelineProps) => {
  if (!history || history.length === 0) {
    return (
      <div className="py-2 text-[11px] text-gray-500 flex items-center gap-2">
        <Clock size={13} className="text-gray-400" />
        <span>Task assigned {fallbackDate ? `on ${fallbackDate}` : 'recently'}. No submissions yet.</span>
      </div>
    );
  }

  return (
    <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-gray-200">
      {history.map((item, idx) => {
        const isApproved = item.action.toLowerCase().includes('approved');
        const isChanges = item.action.toLowerCase().includes('changes');

        return (
          <div key={idx} className="relative flex items-start gap-3 text-xs pl-1">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 z-10 ${
                isApproved
                  ? 'bg-green-100 text-green-600'
                  : isChanges
                    ? 'bg-orange-100 text-orange-600'
                    : 'bg-teal-primary/10 text-teal-primary'
              }`}
            >
              {isApproved ? (
                <CheckCircle2 size={12} />
              ) : isChanges ? (
                <AlertCircle size={12} />
              ) : (
                <Clock size={12} />
              )}
            </div>
            <div className="flex-1 bg-gray-50/80 p-2.5 rounded-lg border border-gray-100">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-gray-900">{item.action}</span>
                <span className="text-[10px] text-gray-400">
                  {formatDate(item.at)} {formatTime(item.at)}
                </span>
              </div>
              <p className="text-[11px] text-gray-600">By {item.by}</p>
              {item.comment && (
                <p className="text-[11px] text-orange-800 bg-orange-50 p-1.5 rounded mt-1 border border-orange-100">
                  &ldquo;{item.comment}&rdquo;
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatusTimeline;

