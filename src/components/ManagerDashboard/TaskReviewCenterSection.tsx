import ReviewSubmissionCard from './ReviewSubmissionCard';
import Badge from '../Common/Badge';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTeam } from '@hooks/useTeam';

const TaskReviewCenterSection = () => {
  const { teamSubmissions } = useTeam();

  // Direct reports' waiting submissions, oldest first: the dashboard shows the oldest one.
  const reviewQueue = teamSubmissions
    .filter((s) => s.status === 'Waiting Review')
    .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());
  const currentSubmission = reviewQueue[0];

  return (
    <div className="mt-8 mb-6">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-gray-900">Task review center</h2>
          <Link
            to="/manager/reviews"
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-teal-primary hover:text-teal-hover rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
          >
            Open review center <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
        <Badge
          color="blue"
          className="bg-teal-primary/10 text-teal-hover px-3 py-1 rounded-md shadow-sm"
        >
          {reviewQueue.length} waiting review{reviewQueue.length > 0 ? ' · oldest first' : ''}
        </Badge>
      </div>

      {/* Review Submission Queue */}
      <div className="relative min-h-[360px]">
        <AnimatePresence mode="wait">
          {currentSubmission ? (
            <motion.div
              key={currentSubmission.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20, scale: 0.98 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <ReviewSubmissionCard submission={currentSubmission} />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="text-center p-8 bg-white rounded-xl border border-gray-200 shadow-sm"
            >
              <div className="w-12 h-12 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-[14px] font-bold text-gray-900 mb-1">All caught up!</h3>
              <p className="text-[12px] text-gray-500 font-medium">No tasks currently waiting for review.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TaskReviewCenterSection;
