import { Task } from '../types/task';
import { Meeting } from '../types/meeting';
import { Notification } from '../types/notification';
import { Submission } from '../types/submission';
import { AttendanceRecord, Holiday } from '../types/attendance';
import { LeaveRequest, LeaveBalance } from '../types/leave';
import { Announcement } from '../types/announcement';
import { ConversationRecord, Message } from '../types/message';
import { UserSettings, DEFAULT_USER_SETTINGS } from '../types/settings';
import { Employee, Department, Manager } from '../types/people';
import { EMPLOYEES, DEPARTMENTS, MANAGERS } from '../data/people';
import { FeedbackSnippet } from '../types/review';
import { SAMPLE_FEEDBACK_SNIPPETS } from '../data/feedbackSnippets';
import { TaskTemplate, ExtensionRequest } from '../types/taskManagement';
import { OneOnOneNote, Goal, Kudos } from '../types/team';
import { TimesheetApproval } from '../types/approvals';
import { DepartmentDocument } from '../types/document';
import { createSeedTeam } from './seedTeam';
import { ManagerSettings } from '../types/managerSettings';

export interface RunningTimer {
  taskId: string;
  startedAt: string; // ISO string
}

export interface AppData {
  tasks: Task[];
  meetings: Meeting[];
  notifications: Notification[];
  submissions: Submission[];
  attendance: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  leaveBalances: Record<string, LeaveBalance>;
  holidays: Holiday[];
  announcements: Announcement[];
  /** Two-person records; see messageService.conversationsFor() for the per-viewer list. */
  conversations: ConversationRecord[];
  messages: Message[];
  userSettings: UserSettings;
  runningTimer?: RunningTimer | null;
  earnedBadges?: Record<string, string[]>;
  employees: Employee[];
  departments: Department[];
  managers: Manager[];
  feedbackSnippets: FeedbackSnippet[];
  /** Unsent assignments. Kept apart from tasks so no task list or search ever shows them. */
  taskDrafts: Task[];
  taskTemplates: TaskTemplate[];
  extensionRequests: ExtensionRequest[];
  /** Private to the authoring manager. Never read by employee screens. */
  oneOnOneNotes: OneOnOneNote[];
  goals: Goal[];
  kudos: Kudos[];
  timesheetApprovals: TimesheetApproval[];
  /** Department documents: metadata only (link or note). */
  documents: DepartmentDocument[];
  /** Per-manager preferences (thresholds, default view, notification toggles), keyed by manager id. */
  managerSettings: Record<string, ManagerSettings>;
}

// v5: Phase M2 seed (workload mix, templates, extension requests). Older keys are discarded and reseeded.
// v8 (M7): reseeds once; conversations are now two-person records.
const STORAGE_KEY = 'mint_data_v8';
const LEGACY_KEYS = ['mint_data_v7', 'mint_data_v6', 'mint_data_v5', 'mint_data_v4', 'mint_data_v3', 'mint_data_v2', 'mint_data'];

const clearLegacyKeys = (): void => {
  try {
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage unavailable: nothing to clean up
  }
};

export const loadData = (): AppData | null => {
  clearLegacyKeys();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed.submissions) parsed.submissions = [];
    // M1 migration: fields added to existing records without discarding saved data.
    parsed.submissions = parsed.submissions.map((sub) => ({
      ...sub,
      previousVersions: sub.previousVersions ?? [],
    }));
    if (!parsed.feedbackSnippets) parsed.feedbackSnippets = SAMPLE_FEEDBACK_SNIPPETS;
    // M2 migration: default the new task fields and slices.
    parsed.tasks = (parsed.tasks ?? []).map((t) => ({
      ...t,
      isDraft: t.isDraft ?? false,
      extensionHistory: t.extensionHistory ?? [],
    }));
    if (!parsed.taskDrafts) parsed.taskDrafts = [];
    if (!parsed.taskTemplates) parsed.taskTemplates = [];
    if (!parsed.extensionRequests) parsed.extensionRequests = [];
    if (!parsed.timesheetApprovals) parsed.timesheetApprovals = [];
    if (!parsed.documents) parsed.documents = [];
    // M8 migration: per-manager settings start empty and fall back to defaults.
    if (!parsed.managerSettings) parsed.managerSettings = {};
    // M3 migration: add the people slices with sample data, keeping everything else.
    if (!parsed.oneOnOneNotes || !parsed.goals || !parsed.kudos) {
      const team = createSeedTeam(new Date());
      parsed.oneOnOneNotes = parsed.oneOnOneNotes ?? team.oneOnOneNotes;
      parsed.goals = parsed.goals ?? team.goals;
      parsed.kudos = parsed.kudos ?? team.kudos;
    }
    if (!parsed.attendance) parsed.attendance = [];
    if (!parsed.leaveRequests) parsed.leaveRequests = [];
    if (!parsed.leaveBalances) parsed.leaveBalances = {};
    if (!parsed.holidays) parsed.holidays = [];
    if (!parsed.announcements) parsed.announcements = [];
    if (!parsed.conversations) parsed.conversations = [];
    if (!parsed.messages) parsed.messages = [];
    if (!parsed.userSettings) parsed.userSettings = DEFAULT_USER_SETTINGS;
    if (!parsed.employees || parsed.employees.length === 0) parsed.employees = EMPLOYEES;
    if (!parsed.departments || parsed.departments.length === 0) parsed.departments = DEPARTMENTS;
    if (!parsed.managers || parsed.managers.length === 0) parsed.managers = MANAGERS;
    return parsed;
  } catch {
    return null;
  }
};

export const saveData = (data: AppData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Gracefully handle storage disabled / quota exceeded
  }
};

export const resetData = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Gracefully handle storage disabled
  }
};
