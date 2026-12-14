import { Announcement } from '../types/announcement';

export const createSeedAnnouncements = (now: Date): Announcement[] => {
  const d = (hoursAgo: number) =>
    new Date(now.getTime() - hoursAgo * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'ann-1',
      title: 'Q4 Product Roadmap & Strategic Vision Launch',
      content:
        'We are thrilled to roll out our Q4 strategic company objectives. Our product and engineering teams will focus on platform reliability, enhanced employee workflows, and deep analytics. Please join the town hall this Thursday at 4:00 PM for the leadership Q&A.',
      authorName: 'David Kim',
      authorRole: 'Founder & CEO',
      isPinned: true,
      createdAt: d(3), // 3 hours ago
      category: 'General',
      tags: ['Roadmap', 'Company', 'Leadership'],
    },
    {
      id: 'ann-2',
      title: 'Updated Health & Wellness Flexible Leave Policies',
      content:
        'Effective this month, our annual wellness days have expanded. Employees may utilize sick or casual leave for preventive mental health days and doctor consultations without requiring prior physical documentation for single-day leaves.',
      authorName: 'Sarah Chen',
      authorRole: 'Head of People & Operations',
      isPinned: true,
      createdAt: d(26), // Yesterday
      category: 'Policy',
      tags: ['HR', 'Policy', 'Wellness'],
    },
    {
      id: 'ann-3',
      title: 'Frontend Architecture Best Practices & Guidelines',
      content:
        'The engineering core team has published updated component patterns, strict TypeScript standards, and performance budgets. Make sure to check the dev portal before opening review submissions.',
      authorName: 'Ryan Patel',
      authorRole: 'Lead Frontend Engineer',
      isPinned: false,
      createdAt: d(48), // 2 days ago
      category: 'Engineering',
      tags: ['Engineering', 'Design System'],
    },
    {
      id: 'ann-4',
      title: 'Upcoming Corporate Hackathon & Innovation Week',
      content:
        'Mark your calendars for November 20-22! All cross-functional teams will collaborate on experimental AI workflows, internal productivity tools, and customer delights. Prizes include learning stipends and team retreats.',
      authorName: 'Jessica Taylor',
      authorRole: 'Product Director',
      isPinned: false,
      createdAt: d(96), // 4 days ago
      category: 'Event',
      tags: ['Hackathon', 'Innovation'],
    },
    {
      id: 'ann-5',
      title: 'Cybersecurity Best Practices & Phishing Awareness',
      content:
        'Security reminder: Never share one-time tokens or credentials across slack or email. Always verify domain certificates before logging into internal staging tooling.',
      authorName: 'Marcus Vance',
      authorRole: 'Information Security Lead',
      isPinned: false,
      createdAt: d(168), // 7 days ago
      category: 'Security',
      tags: ['Security', 'Best Practices'],
    },
  ];
};

