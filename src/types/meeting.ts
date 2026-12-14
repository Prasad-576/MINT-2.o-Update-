export interface MeetingActionItem {
  id: string;
  text: string;
  assigneeId: string;
  /** Set once a task has been created from this item. */
  taskId?: string;
}

export interface Meeting {
  id: string;
  title: string;
  startAt: string; // ISO string
  endAt: string; // ISO string
  /** Display summary such as "with Priya, Kabir +2". Kept for older screens. */
  people: string;
  /** Who can see the meeting: the organizer plus these people. */
  attendeeIds: string[];
  organizerId: string;
  link?: string;
  agenda?: string;
  notes?: string;
  actionItems: MeetingActionItem[];
}
