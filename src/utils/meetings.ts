import { Meeting } from '../types/meeting';
import { personName } from './people';

/** A person sees a meeting when they organise it or are invited. */
export const isMeetingVisibleTo = (m: Meeting, personId: string | undefined): boolean =>
  !!personId && (m.organizerId === personId || m.attendeeIds.includes(personId));

export const participantsOf = (m: Meeting): string[] => Array.from(new Set([m.organizerId, ...m.attendeeIds]));

export const meetingsOverlap = (aStart: string, aEnd: string, bStart: string, bEnd: string): boolean =>
  new Date(aStart).getTime() < new Date(bEnd).getTime() && new Date(bStart).getTime() < new Date(aEnd).getTime();

/** "with Priya, Kabir +2" from attendee ids (the organiser is left out). */
export const peopleSummary = (attendeeIds: string[], organizerId: string): string => {
  const names = attendeeIds.filter((id) => id !== organizerId).map((id) => personName(id).split(' ')[0]);
  if (names.length === 0) return 'Just you';
  return `with ${names.slice(0, 2).join(', ')}${names.length > 2 ? ` +${names.length - 2}` : ''}`;
};

export const isPastMeeting = (m: Meeting, now = new Date()): boolean => new Date(m.endAt).getTime() <= now.getTime();
