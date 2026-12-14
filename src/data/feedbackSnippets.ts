import { FeedbackSnippet } from '../types/review';

/** Sample data: starter feedback snippets for the demo manager. */
export const SAMPLE_FEEDBACK_SNIPPETS: FeedbackSnippet[] = [
  {
    id: 'snip-1',
    ownerId: 'mgr-1',
    text: 'Great work, this is ready to ship. Thanks for the clear write-up.',
    createdAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 'snip-2',
    ownerId: 'mgr-1',
    text: 'Please align the copy and visuals with the latest brand guidelines and resubmit.',
    createdAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 'snip-3',
    ownerId: 'mgr-1',
    text: 'Add the source files and final export links so the team can reuse them.',
    createdAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 'snip-4',
    ownerId: 'mgr-1',
    text: 'The direction is good, but the remaining work needs a clear plan and timeline.',
    createdAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 'snip-5',
    ownerId: 'mgr-1',
    text: 'Forwarding to the founder for final sign-off given the campaign budget impact.',
    createdAt: '2026-01-05T09:00:00.000Z',
  },
];
