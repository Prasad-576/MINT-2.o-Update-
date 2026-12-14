/**
 * Date and time formatting utilities using Intl.
 */

export const formatDate = (
  dateInput: string | Date,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', options).format(date);
};

export const formatTime = (dateInput: string | Date): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};

export const relativeDue = (dueAtInput: string | Date): string => {
  const target = typeof dueAtInput === 'string' ? new Date(dueAtInput) : dueAtInput;
  if (isNaN(target.getTime())) return '';

  const now = new Date();
  const timePart = formatTime(target);

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const targetStart = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const dayDiff = Math.round((targetStart - todayStart) / (1000 * 60 * 60 * 24));

  if (dayDiff === 0) {
    return `today, ${timePart}`;
  }
  if (dayDiff === 1) {
    return `tomorrow, ${timePart}`;
  }
  if (dayDiff === -1) {
    return `yesterday, ${timePart}`;
  }
  if (dayDiff > 1 && dayDiff < 7) {
    const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(target);
    return `${weekday}, ${timePart}`;
  }

  return `${formatDate(target)}, ${timePart}`;
};

export const formatRelativeTime = (dateInput: string | Date): string => {
  const target = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(target.getTime())) return '';

  const diffMs = Date.now() - target.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSec < 45) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatDate(target, { month: 'short', day: 'numeric' });
};

export const isSameDay = (dateA: string | Date, dateB: string | Date): boolean => {
  const a = typeof dateA === 'string' ? new Date(dateA) : dateA;
  const b = typeof dateB === 'string' ? new Date(dateB) : dateB;
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

export const isToday = (dateInput: string | Date): boolean => {
  return isSameDay(dateInput, new Date());
};

export const isTomorrow = (dateInput: string | Date): boolean => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return isSameDay(dateInput, tomorrow);
};

export const isOverdue = (dueAtInput: string | Date, status?: string): boolean => {
  if (status === 'Completed' || status === 'Approved' || status === 'Cancelled') return false;
  const target = typeof dueAtInput === 'string' ? new Date(dueAtInput) : dueAtInput;
  if (isNaN(target.getTime())) return false;
  return target.getTime() < Date.now();
};

export const isDueSoon = (dueAtInput: string | Date, status?: string): boolean => {
  if (status === 'Completed' || status === 'Approved' || status === 'Cancelled') return false;
  const target = typeof dueAtInput === 'string' ? new Date(dueAtInput) : dueAtInput;
  if (isNaN(target.getTime())) return false;
  const diff = target.getTime() - Date.now();
  return diff > 0 && diff <= 24 * 60 * 60 * 1000;
};

export const isMeetingSoon = (startAtInput: string | Date): boolean => {
  const target = typeof startAtInput === 'string' ? new Date(startAtInput) : startAtInput;
  if (isNaN(target.getTime())) return false;
  const diff = target.getTime() - Date.now();
  return diff > 0 && diff <= 30 * 60 * 1000;
};

export const greeting = (hour?: number): string => {
  const h = typeof hour === 'number' ? hour : new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};
