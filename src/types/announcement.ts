export type AnnouncementAudience = 'everyone' | 'team' | 'people';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  isPinned: boolean;
  createdAt: string; // ISO string
  category?: 'General' | 'Policy' | 'Engineering' | 'Event' | 'Security';
  tags?: string[];
  /** Set for posts made in the app; older company posts have none and cannot be edited. */
  authorId?: string;
  /** Missing = everyone (company-wide posts). */
  audience?: AnnouncementAudience;
  /** Resolved recipients for 'team' and 'people' (team is fixed at publish time). */
  recipientIds?: string[];
  /** Last day the post is shown, YYYY-MM-DD. */
  expiresOn?: string;
  updatedAt?: string; // ISO string
}
