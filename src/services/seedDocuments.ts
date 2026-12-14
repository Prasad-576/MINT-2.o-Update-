import { DepartmentDocument } from '../types/document';
import { Announcement } from '../types/announcement';
import { addDays, toYmd } from '@utils/ymd';

/** Sample data for Phase M7: department documents (metadata only) and one expired team post. */
export const createSeedDocuments = (now: Date): DepartmentDocument[] => {
  const ago = (days: number) => new Date(now.getTime() - days * 864e5).toISOString();
  const base = { departmentId: 'dept-marketing', ownerId: 'mgr-1' };
  return [
    { ...base, id: 'doc-1', title: 'Brand guidelines 2026', folder: 'Brand', description: 'Sample: logo usage, colours and tone of voice.', tags: ['brand', 'design'], kind: 'link', link: 'https://example.com/brand-guidelines', shared: true, createdAt: ago(20) },
    { ...base, id: 'doc-2', title: 'Campaign brief template', folder: 'Templates', description: 'Sample: start every campaign from this brief.', tags: ['campaigns', 'template'], kind: 'link', link: 'https://example.com/campaign-brief', shared: true, createdAt: ago(12) },
    { ...base, id: 'doc-3', title: 'Social media posting policy', folder: 'Policies', description: 'Sample: what we post and who approves it.', tags: ['social', 'policy'], kind: 'note', note: 'Sample note: all paid posts need manager approval; organic posts need a second reviewer.', shared: true, createdAt: ago(40) },
    { ...base, id: 'doc-4', title: 'Q4 budget draft', folder: 'Reports', description: 'Sample: working numbers, not final.', tags: ['budget', 'q4'], kind: 'link', link: 'https://example.com/q4-budget', shared: false, createdAt: ago(3) },
  ];
};

export const createSeedTeamAnnouncements = (now: Date): Announcement[] => [
  {
    id: 'ann-team-expired',
    title: 'Sample: office closed for maintenance',
    content: 'Sample: the 3rd floor was closed for maintenance last week. Please use the 2nd floor meeting rooms.',
    authorId: 'mgr-1',
    authorName: 'Sarah Chen',
    authorRole: 'Department Manager',
    isPinned: false,
    createdAt: new Date(now.getTime() - 10 * 864e5).toISOString(),
    category: 'General',
    tags: [],
    audience: 'team',
    recipientIds: ['emp-1', 'emp-2', 'emp-3', 'emp-4', 'emp-5', 'emp-6', 'emp-7', 'emp-8'],
    expiresOn: addDays(toYmd(now), -2),
  },
];
