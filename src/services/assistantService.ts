import { Task } from '../types/task';
import { Meeting } from '../types/meeting';
import { AttendanceRecord } from '../types/attendance';
import { LeaveBalance, LeaveRequest } from '../types/leave';
import { Submission } from '../types/submission';
import { Employee } from '../types/people';
import { WaitingThresholds } from '../types/managerSettings';
import { formatDate, isOverdue } from '@utils/date';
import { addDays, formatYmd, isWeekend, parseYmd, toYmd, weekStartOf } from '@utils/ymd';
import { isActiveTask, workloadFor, Workload } from '@utils/workload';
import { completedInRange } from '@utils/metrics';
import { waitingInfo } from '@utils/reviewStatus';
import { draftFeedback } from '@utils/feedbackDraft';

export interface AssistantAction {
  label: string;
  /** Route to open. Empty means "send the label as the next question". */
  to: string;
  /** Manager only: a drafted comment to put into the Request changes form of this submission. */
  feedback?: { submissionId: string; text: string };
}

export interface AssistantReply {
  text: string;
  actions?: AssistantAction[];
}

export interface AssistantContext {
  tasks: Task[];
  meetings: Meeting[];
  attendance: AttendanceRecord[];
  leaveBalances: Record<string, LeaveBalance>;
  employeeId: string;
  userName: string;
}

const findTaskByQuery = (tasks: Task[], query: string): Task | undefined => {
  const clean = query
    .toLowerCase()
    .replace(/(summarise|summarize|summary of|draft a submission note for|submission note for|draft note for|task)/gi, '')
    .trim();
  return !clean ? tasks[0] : tasks.find((t) => t.title.toLowerCase().includes(clean) || t.project.toLowerCase().includes(clean));
};

export const ask = async (
  message: string,
  context: AssistantContext
): Promise<AssistantReply> => {
  // Simulate natural assistant latency without external API
  await new Promise((resolve) => setTimeout(resolve, 550));

  const text = message.toLowerCase().trim();
  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();

  // 1. Tasks due this week
  if (text.includes('due this week') || text.includes('tasks this week') || text.includes('due soon')) {
    const endOfWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const dueThisWeek = context.tasks.filter((t) => {
      if (t.status === 'Completed' || t.status === 'Approved') return false;
      const d = new Date(t.dueAt);
      return d >= now && d <= endOfWeek;
    });

    if (dueThisWeek.length === 0) {
      return {
        text: 'You have no open tasks due this week! You are completely on track.',
        actions: [{ label: 'View All Tasks', to: '/dashboard/tasks' }],
      };
    }

    const items = dueThisWeek
      .map(
        (t) =>
          `• **${t.title}** (${t.priority} priority, due ${new Date(t.dueAt).toLocaleDateString([], { month: 'short', day: 'numeric' })})`
      )
      .join('\n');

    return {
      text: `You have ${dueThisWeek.length} task(s) due within the next 7 days:\n\n${items}`,
      actions: [{ label: 'Open My Tasks', to: '/dashboard/tasks?tab=Active' }],
    };
  }

  // 2. Overdue tasks
  if (text.includes('overdue') || text.includes('late task') || text.includes('behind schedule')) {
    const overdue = context.tasks.filter((t) => isOverdue(t.dueAt, t.status));

    if (overdue.length === 0) {
      return {
        text: 'Great work! You have zero overdue tasks across your assignments.',
        actions: [{ label: 'Check Tasks', to: '/dashboard/tasks' }],
      };
    }

    const items = overdue
      .map(
        (t) =>
          `• **${t.title}** (Was due: ${new Date(t.dueAt).toLocaleDateString([], { month: 'short', day: 'numeric' })})`
      )
      .join('\n');

    return {
      text: `You currently have ${overdue.length} overdue task(s):\n\n${items}\n\nI recommend addressing these first or requesting an extension.`,
      actions: [{ label: 'View Overdue Tasks', to: '/dashboard/tasks?tab=Overdue' }],
    };
  }

  // 3. What should I do first
  if (
    text.includes('what should i do first') ||
    text.includes('do first') ||
    text.includes('what next') ||
    text.includes('prioritize')
  ) {
    const openTasks = context.tasks.filter(
      (t) => t.status !== 'Completed' && t.status !== 'Approved'
    );

    if (openTasks.length === 0) {
      return {
        text: 'All your tasks are completed! Enjoy your focus time or sync with your manager.',
      };
    }

    const scored = openTasks.map((t) => {
      let score = t.priority === 'High' ? 35 : t.priority === 'Medium' ? 20 : 10;
      const diffHours = (new Date(t.dueAt).getTime() - now.getTime()) / (1000 * 60 * 60);
      score += diffHours < 0 ? 60 : diffHours < 24 ? 40 : diffHours < 72 ? 25 : 10;
      score += Math.round((100 - t.progress) / 10);
      return { task: t, score, diffHours };
    }).sort((a, b) => b.score - a.score);

    const topThree = scored.slice(0, 3);
    const breakdown = topThree.map((item, idx) => {
      const reason = item.diffHours < 0 ? 'Overdue' : item.diffHours < 24 ? 'Due in <24h' : `${item.task.priority} priority`;
      return `${idx + 1}. **${item.task.title}** (${item.task.priority}) — ${reason}, ${item.task.progress}% done.`;
    }).join('\n\n');

    return {
      text: `Based on deadlines and priority weighting, here is what you should tackle first:\n\n${breakdown}`,
      actions: topThree.map((i) => ({ label: `Work on "${i.task.title.slice(0, 20)}..."`, to: `/dashboard/tasks/${i.task.id}` })),
    };
  }

  // 4. Summarise a named task
  if (text.includes('summarise') || text.includes('summarize') || text.includes('summary of')) {
    const task = findTaskByQuery(context.tasks, text);
    if (!task) {
      return {
        text: 'I could not find a task matching that title. Please specify a task name.',
        actions: [{ label: 'Browse Tasks', to: '/dashboard/tasks' }],
      };
    }

    const subtasks = task.subtasks || [];
    const doneSubtasks = subtasks.filter((s) => s.done).length;

    return {
      text: `📋 **Task Summary: ${task.title}**\n• **Status:** ${task.status} (${task.progress}% done)\n• **Priority:** ${task.priority}\n• **Project:** ${task.project}\n• **Due:** ${new Date(task.dueAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}\n• **Subtasks:** ${doneSubtasks}/${subtasks.length} completed\n• **Overview:** ${task.description || 'No description provided.'}`,
      actions: [{ label: 'Open Task Page', to: `/dashboard/tasks/${task.id}` }],
    };
  }

  // 5. Next meeting
  if (text.includes('next meeting') || text.includes('meeting') || text.includes('meetings')) {
    const upcoming = context.meetings
      .filter((m) => new Date(m.startAt).getTime() >= now.getTime() - 15 * 60 * 1000)
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

    if (upcoming.length === 0) {
      return {
        text: 'You have no more meetings scheduled for today! Enjoy your uninterrupted deep work.',
      };
    }

    const nextM = upcoming[0];
    const timeFormatted = new Date(nextM.startAt).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return {
      text: `Your next meeting is **${nextM.title}**.\n• **Time:** Today at ${timeFormatted}\n• **Attendees:** ${nextM.people}${nextM.link ? `\n• **Link:** ${nextM.link}` : ''}`,
      actions: [{ label: 'View Calendar', to: '/dashboard' }],
    };
  }

  // 6. Leave balance
  if (text.includes('leave balance') || text.includes('leave') || text.includes('vacation') || text.includes('pto')) {
    const balances = context.leaveBalances[context.employeeId] || { Casual: 12, Sick: 8, Earned: 15 };
    const total = balances.Casual + balances.Sick + balances.Earned;

    return {
      text: `Your current leave quotas are:\n• **Casual Leave (CL):** ${balances.Casual} days\n• **Sick Leave (SL):** ${balances.Sick} days\n• **Earned Leave (EL):** ${balances.Earned} days\nTotal available: **${total} days**.`,
      actions: [{ label: 'Apply for Leave', to: '/dashboard/leave' }],
    };
  }

  // 7. Today's attendance status
  if (text.includes('attendance') || text.includes('check in') || text.includes('punch') || text.includes('clock')) {
    const todayRecord = context.attendance.find(
      (a) => a.employeeId === context.employeeId && a.date === todayStr
    );

    if (!todayRecord || !todayRecord.checkInAt) {
      return {
        text: 'You have not checked in yet today! Standard shift began at 09:00 AM. Remember to log your check-in.',
        actions: [{ label: 'Punch In Now', to: '/dashboard/attendance' }],
      };
    }

    const checkInTime = new Date(todayRecord.checkInAt).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const checkOutMsg = todayRecord.checkOutAt
      ? `\n• **Checked Out:** ${new Date(todayRecord.checkOutAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}`
      : '\n• **Shift Status:** Active';

    return {
      text: `Today's attendance record:\n• **Status:** ${todayRecord.status}\n• **Checked In:** ${checkInTime}${checkOutMsg}`,
      actions: [{ label: 'View Attendance Timesheet', to: '/dashboard/attendance' }],
    };
  }

  // 8. Draft a submission note
  if (text.includes('draft') || text.includes('submission note')) {
    const task = findTaskByQuery(context.tasks, text);
    if (!task) {
      return {
        text: 'Please specify a task title to draft a submission note for.',
        actions: [{ label: 'Browse Tasks', to: '/dashboard/tasks' }],
      };
    }

    const subtasks = task.subtasks || [];
    const done = subtasks.filter((s) => s.done);
    const subtaskList =
      done.length > 0
        ? done.map((s) => `  - Completed: ${s.title}`).join('\n')
        : '  - Core milestones implemented and verified.';

    return {
      text: `Here is a submission note draft for **${task.title}**:\n\n**Work Completed:**\nAchieved ${task.progress}% completion:\n${subtaskList}\n\n**Challenges Faced:**\nMaintained high visual fidelity; aligned with team design standards.\n\n**Next Steps:**\nDeliverables ready for manager sign-off.`,
      actions: [{ label: 'Open Deliverable Modal', to: `/dashboard/tasks/${task.id}` }],
    };
  }

  // Default / Help
  const fn = context.userName.split(' ')[0];
  return {
    text: `Hello ${fn}! Try asking:\n• "What should I do first?"\n• "Tasks due this week"\n• "Overdue tasks"\n• "My next meeting"\n• "My leave balance"\n• "Today's attendance status"\n• "Summarise task <name>"\n• "Draft a submission note for <name>"`,
    actions: [{ label: 'What should I do first?', to: '' }, { label: 'Tasks due this week', to: '' }, { label: 'My leave balance', to: '' }],
  };
};

// ---------------------------------------------------------------------------
// Manager assistant (Phase M9). Rule-based over live store data. A real LLM will be
// reached through the backend later, so no API key ever lives in front-end code.
// ---------------------------------------------------------------------------

export interface ManagerAttentionItem {
  label: string;
  count: number;
  detail?: string;
  href: string;
}

export interface ManagerAssistantContext {
  managerName: string;
  /** Direct reports. */
  team: Employee[];
  /** Every task in the store; narrowed to the team here. */
  tasks: Task[];
  /** The team's submissions. */
  submissions: Submission[];
  /** The team's leave requests. */
  leaveRequests: LeaveRequest[];
  thresholds: WaitingThresholds;
  /** The dashboard Attention rows, so both always agree. */
  attention: ManagerAttentionItem[];
  now?: number;
}

export const MANAGER_QUICK_CHIPS = [
  'What needs my attention?',
  'Who has the most work?',
  'Who has capacity this week?',
  'Which submissions have waited longest?',
  'How is the team doing this week?',
  'Who is on leave today?',
  'Suggest who should take a High priority task',
];

const MANAGER_HELP = [
  '"What needs my attention?"',
  '"Who has the most work?"',
  '"Who has capacity this week?"',
  '"Which submissions have waited longest?"',
  '"How is the team doing this week?"',
  '"Who is on leave today?"',
  '"Summarise <task or person>" (a submission)',
  '"Draft feedback for <task or person>"',
  '"Suggest who should take a High / Medium / Low priority task"',
];

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const firstNameOf = (name: string) => name.split(' ')[0];
const dayLabel = (ymd: string) => formatYmd(ymd, { weekday: 'short', day: 'numeric', month: 'short' });

/** First working day after a leave ends. */
const nextWorkday = (ymd: string): string => {
  let d = addDays(ymd, 1);
  while (isWeekend(d)) d = addDays(d, 1);
  return d;
};

const approvedLeaveOn = (leaves: LeaveRequest[], employeeId: string, ymd: string) =>
  leaves.find((r) => r.employeeId === employeeId && r.status === 'Approved' && r.fromDate <= ymd && r.toDate >= ymd);

const pendingLeaveIn = (leaves: LeaveRequest[], employeeId: string, days: string[]) =>
  leaves.find((r) => r.employeeId === employeeId && r.status === 'Pending' && days.some((d) => r.fromDate <= d && r.toDate >= d));

interface MemberLoad {
  employee: Employee;
  load: Workload;
}

const teamLoads = (ctx: ManagerAssistantContext): MemberLoad[] =>
  ctx.team.map((employee) => ({ employee, load: workloadFor(employee.id, ctx.tasks) }));

const loadLine = ({ employee, load }: MemberLoad) =>
  `• **${employee.name}**: ${load.level} (score ${load.score}), ${plural(load.active, 'active task')}, ${load.overdue} overdue, ${load.inReview} in review`;

const taskOf = (ctx: ManagerAssistantContext, s: Submission) => ctx.tasks.find((t) => t.id === s.taskId);
const nameOf = (ctx: ManagerAssistantContext, id: string) => ctx.team.find((e) => e.id === id)?.name ?? 'Team member';

const STOP_WORDS = new Set([
  'summarise', 'summarize', 'summary', 'draft', 'write', 'give', 'me', 'some', 'feedback', 'for', 'of', 'on', 'to',
  'the', 'a', 'an', 'submission', 'submissions', 'task', 'please', 'review', 'named', 'called', 'about', 'from', 'by', 'can', 'you',
]);

/** Best submission for the words left once the intent words are removed. Waiting items win ties. */
const findSubmission = (query: string, ctx: ManagerAssistantContext): Submission | undefined => {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  if (tokens.length === 0) return undefined;
  return ctx.submissions
    .map((s) => {
      const task = taskOf(ctx, s);
      const hay = `${task?.title ?? ''} ${task?.project ?? ''} ${nameOf(ctx, s.employeeId)}`.toLowerCase();
      return { s, score: tokens.filter((t) => hay.includes(t)).length };
    })
    .filter((x) => x.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.s.status === 'Waiting Review') - Number(a.s.status === 'Waiting Review') ||
        b.s.submittedAt.localeCompare(a.s.submittedAt)
    )[0]?.s;
};

/** When no submission was named: offer the waiting ones as one-tap follow-ups. */
const pickSubmissionReply = (verb: 'Summarise' | 'Draft feedback for', ctx: ManagerAssistantContext): AssistantReply => {
  const waiting = ctx.submissions
    .filter((s) => s.status === 'Waiting Review')
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))
    .slice(0, 3);
  if (waiting.length === 0) {
    return {
      text: `Tell me which submission, for example "${verb} <task title or person>". Nothing is waiting for review right now.`,
      actions: [{ label: 'Open reviews', to: '/manager/reviews?tab=all' }],
    };
  }
  return {
    text: `Which submission? Name the task or the person, or pick one that is waiting:`,
    actions: waiting.map((s) => ({ label: `${verb} ${taskOf(ctx, s)?.title ?? nameOf(ctx, s.employeeId)}`, to: '' })),
  };
};

const mostWork = (ctx: ManagerAssistantContext): AssistantReply => {
  const loads = teamLoads(ctx).sort((a, b) => b.load.score - a.load.score || a.employee.name.localeCompare(b.employee.name));
  if (loads.length === 0) return { text: 'You have no direct reports yet.' };
  const top = loads.slice(0, 3);
  return {
    text: `Highest workload first (score = active + 2 × overdue + 0.5 × in review):\n${top.map(loadLine).join('\n')}`,
    actions: [
      ...top.slice(0, 2).map(({ employee }) => ({ label: `Open ${firstNameOf(employee.name)}`, to: `/manager/employees/${employee.id}` })),
      { label: 'All workloads', to: '/manager/employees' },
    ],
  };
};

/** Working days left this week, or next week's working days at the weekend. */
const workdaysThisWeek = (now: number): string[] => {
  const today = toYmd(new Date(now));
  const start = isWeekend(today) ? addDays(weekStartOf(new Date(now)), 7) : today;
  const friday = addDays(weekStartOf(parseYmd(start)), 4);
  const days: string[] = [];
  for (let d = start; d <= friday; d = addDays(d, 1)) days.push(d);
  return days;
};

const capacity = (ctx: ManagerAssistantContext, now: number): AssistantReply => {
  const days = workdaysThisWeek(now);
  const rows = teamLoads(ctx)
    .filter(({ load }) => load.level === 'Light' || load.level === 'Balanced')
    .map((m) => ({ ...m, leave: days.filter((d) => approvedLeaveOn(ctx.leaveRequests, m.employee.id, d)) }))
    .filter((m) => m.leave.length < days.length)
    .sort((a, b) => a.load.score - b.load.score || a.leave.length - b.leave.length);
  if (rows.length === 0) {
    return {
      text: 'Nobody has spare capacity this week: everyone is Heavy, Overloaded or on leave for the rest of the week.',
      actions: [{ label: 'See workloads', to: '/manager/employees' }],
    };
  }
  const lines = rows.map(
    (m) => `${loadLine(m)}${m.leave.length ? `. On leave ${m.leave.map(dayLabel).join(', ')}` : ''}`
  );
  return {
    text: `Light or Balanced workload, available ${days.length === 1 ? `on ${dayLabel(days[0])}, the last working day of the week` : `${dayLabel(days[0])} to ${dayLabel(days[days.length - 1])}`}:\n${lines.join('\n')}`,
    actions: rows.slice(0, 2).map(({ employee }) => ({ label: `Assign to ${firstNameOf(employee.name)}`, to: `/manager/assign?employee=${employee.id}` })),
  };
};

const waitedLongest = (ctx: ManagerAssistantContext, now: number): AssistantReply => {
  const waiting = ctx.submissions
    .filter((s) => s.status === 'Waiting Review')
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  if (waiting.length === 0) {
    return { text: 'No submissions are waiting for review. You are all caught up.', actions: [{ label: 'Review history', to: '/manager/reviews?tab=all' }] };
  }
  const top = waiting.slice(0, 5);
  const lines = top.map((s) => {
    const info = waitingInfo(s.submittedAt, ctx.thresholds, now);
    const flag = info.level === 'alert' ? ` (over ${ctx.thresholds.redHours} h)` : info.level === 'warn' ? ` (over ${ctx.thresholds.amberHours} h)` : '';
    return `• **${taskOf(ctx, s)?.title ?? 'Submission'}** from ${nameOf(ctx, s.employeeId)}: ${info.label.toLowerCase()}${flag}`;
  });
  return {
    text: `${plural(waiting.length, 'submission')} waiting. Longest first:\n${lines.join('\n')}`,
    actions: top.slice(0, 3).map((s) => ({ label: `Open ${taskOf(ctx, s)?.title ?? 'submission'}`, to: `/manager/reviews?sel=${s.id}` })),
  };
};

const teamWeek = (ctx: ManagerAssistantContext, now: number): AssistantReply => {
  const ids = new Set(ctx.team.map((e) => e.id));
  const teamTasks = ctx.tasks.filter((t) => ids.has(t.assigneeId) && !t.isDraft);
  const monday = parseYmd(weekStartOf(new Date(now)));
  monday.setHours(0, 0, 0, 0);
  const completed = completedInRange(teamTasks, ctx.submissions, monday, new Date(now));
  const late = teamTasks.filter((t) => isActiveTask(t) && isOverdue(t.dueAt, t.status));
  const waiting = ctx.submissions.filter((s) => s.status === 'Waiting Review');
  const submitted = ctx.submissions.filter((s) => new Date(s.submittedAt).getTime() >= monday.getTime());
  const lateNames = late.slice(0, 3).map((t) => `${t.title} (${nameOf(ctx, t.assigneeId)}, due ${formatDate(t.dueAt)})`);
  return {
    text: [
      `Week of ${formatDate(monday)} so far:`,
      `• **Completed:** ${completed.length}`,
      `• **Late (overdue, still open):** ${late.length}${lateNames.length ? `\n   ${lateNames.join('\n   ')}` : ''}`,
      `• **Waiting for your review:** ${waiting.length}`,
      `• **Submitted this week:** ${submitted.length}`,
    ].join('\n'),
    actions: [
      ...(late.length ? [{ label: 'Overdue tasks', to: '/manager/tasks?overdue=1' }] : []),
      ...(waiting.length ? [{ label: 'Open reviews', to: '/manager/reviews' }] : []),
      { label: 'Reports', to: '/manager/reports' },
    ],
  };
};

const leaveToday = (ctx: ManagerAssistantContext, now: number): AssistantReply => {
  const today = toYmd(new Date(now));
  const onLeave = ctx.team
    .map((e) => ({ e, r: approvedLeaveOn(ctx.leaveRequests, e.id, today) }))
    .filter((x): x is { e: Employee; r: LeaveRequest } => !!x.r);
  const pending = ctx.team.filter((e) => pendingLeaveIn(ctx.leaveRequests, e.id, [today]));
  const lines = onLeave.map(({ e, r }) => `• **${e.name}**: ${r.type} leave${r.halfDay ? ' (half day)' : ''}, back ${dayLabel(nextWorkday(r.toDate))}`);
  const pendingLine = pending.length ? `\n\nPending requests that cover today: ${pending.map((e) => e.name).join(', ')}.` : '';
  return {
    text: (onLeave.length ? `On leave today (${dayLabel(today)}):\n${lines.join('\n')}` : `Nobody on your team is on approved leave today.`) + pendingLine,
    actions: [
      { label: 'Attendance', to: '/manager/attendance' },
      ...(pending.length ? [{ label: 'Leave approvals', to: '/manager/approvals' }] : []),
    ],
  };
};

const attentionReply = (ctx: ManagerAssistantContext): AssistantReply => {
  if (ctx.attention.length === 0) {
    return { text: 'Nothing needs your attention right now: no late reviews, overdue tasks, pending approvals or overloaded people.' };
  }
  return {
    text: `These need you, most urgent first:\n${ctx.attention.map((a) => `• **${a.count}** ${a.label}${a.detail ? ` (${a.detail})` : ''}`).join('\n')}`,
    actions: ctx.attention.slice(0, 3).map((a) => ({ label: a.label.length > 34 ? `${a.label.slice(0, 32)}…` : a.label, to: a.href })),
  };
};

const summarise = (query: string, ctx: ManagerAssistantContext, now: number): AssistantReply => {
  const s = findSubmission(query, ctx);
  if (!s) return pickSubmissionReply('Summarise', ctx);
  const task = taskOf(ctx, s);
  const subtasks = task?.subtasks ?? [];
  const onTime = task ? new Date(s.submittedAt) <= new Date(task.dueAt) : null;
  const status = s.status === 'Waiting Review' ? `Waiting Review, ${waitingInfo(s.submittedAt, ctx.thresholds, now).label.toLowerCase()}` : s.status;
  return {
    text: [
      `**${task?.title ?? 'Submission'}** by ${nameOf(ctx, s.employeeId)}`,
      `• **Status:** ${status}`,
      `• **Priority:** ${task?.priority ?? 'Not set'}${task ? `, project ${task.project}` : ''}`,
      `• **Submitted:** ${formatDate(s.submittedAt)}${onTime === null ? '' : onTime ? ', on time' : ', after the deadline'}`,
      `• **Checklist:** ${subtasks.length ? `${subtasks.filter((x) => x.done).length} of ${subtasks.length} done` : 'no subtasks'}`,
      `• **Work completed:** ${s.workCompleted || 'Not described.'}`,
      ...(s.remainingWork ? [`• **Remaining:** ${s.remainingWork}`] : []),
      ...(s.challengesFaced ? [`• **Challenges:** ${s.challengesFaced}`] : []),
      `• **Evidence:** ${plural(s.links.length, 'link')}, ${plural(s.attachments.length, 'attachment')}`,
      ...(s.previousVersions.length ? [`• **Resubmission:** version ${s.previousVersions.length + 1}`] : []),
    ].join('\n'),
    actions: [
      { label: 'Open review', to: `/manager/reviews?tab=all&sel=${s.id}` },
      ...(s.status === 'Waiting Review' ? [{ label: `Draft feedback for ${task?.title ?? nameOf(ctx, s.employeeId)}`, to: '' }] : []),
    ],
  };
};

const feedback = (query: string, ctx: ManagerAssistantContext): AssistantReply => {
  const s = findSubmission(query, ctx);
  if (!s) return pickSubmissionReply('Draft feedback for', ctx);
  const task = taskOf(ctx, s);
  const draft = draftFeedback(s, task, firstNameOf(nameOf(ctx, s.employeeId)));
  const waiting = s.status === 'Waiting Review';
  return {
    text: `Draft feedback for **${task?.title ?? 'this submission'}**${waiting ? '' : ` (already ${s.status.toLowerCase()})`}:\n\n${draft}`,
    actions: waiting
      ? [{ label: 'Insert into Request changes', to: `/manager/reviews?sel=${s.id}`, feedback: { submissionId: s.id, text: draft } }]
      : [{ label: 'Open review', to: `/manager/reviews?tab=all&sel=${s.id}` }],
  };
};

const suggestAssignee = (text: string, ctx: ManagerAssistantContext, now: number): AssistantReply => {
  const match = text.match(/\b(high|medium|low)\b/);
  const priority = match ? ((match[1][0].toUpperCase() + match[1].slice(1)) as Task['priority']) : 'Medium';
  const today = toYmd(new Date(now));
  const window = [today, addDays(today, 1), addDays(today, 2)];
  const loads = teamLoads(ctx);
  const away = loads.filter(({ employee }) => window.some((d) => approvedLeaveOn(ctx.leaveRequests, employee.id, d)));
  const highCount = (id: string) => ctx.tasks.filter((t) => t.assigneeId === id && isActiveTask(t) && t.priority === 'High').length;
  const ranked = loads
    .filter((m) => !away.includes(m))
    .sort(
      (a, b) =>
        a.load.score - b.load.score ||
        (priority === 'High' ? highCount(a.employee.id) - highCount(b.employee.id) : 0) ||
        a.employee.name.localeCompare(b.employee.name)
    );
  if (ranked.length === 0) {
    return { text: 'Everyone on your team is on leave in the next three days, so I cannot suggest anyone.', actions: [{ label: 'Team calendar', to: '/manager/calendar' }] };
  }
  const [best, ...rest] = ranked;
  const pendingNote = (id: string) => (pendingLeaveIn(ctx.leaveRequests, id, window) ? ' Has a pending leave request in the next three days.' : '');
  const why = `${best.load.level} workload (score ${best.load.score}, ${plural(best.load.active, 'active task')}${priority === 'High' ? `, ${highCount(best.employee.id)} High priority` : ''}) and no leave in the next three days.`;
  return {
    text: [
      `${match ? '' : 'No priority given, so I assumed Medium.\n'}For a **${priority}** priority task I suggest **${best.employee.name}**: ${why}${pendingNote(best.employee.id)}`,
      ...(rest.length ? ['', 'Next best:', ...rest.slice(0, 2).map((m) => `• ${m.employee.name}: ${m.load.level} (score ${m.load.score})`)] : []),
      ...(away.length ? ['', `Left out (on leave soon): ${away.map((m) => m.employee.name).join(', ')}.`] : []),
    ].join('\n'),
    actions: [
      { label: `Assign to ${firstNameOf(best.employee.name)}`, to: `/manager/assign?employee=${best.employee.id}&priority=${priority}` },
      ...rest.slice(0, 1).map((m) => ({ label: `Assign to ${firstNameOf(m.employee.name)}`, to: `/manager/assign?employee=${m.employee.id}&priority=${priority}` })),
    ],
  };
};

/** Manager questions. Same shape as `ask`, so the chat window is shared. */
export const askManager = async (message: string, ctx: ManagerAssistantContext): Promise<AssistantReply> => {
  await new Promise((resolve) => setTimeout(resolve, 450));
  const text = message.toLowerCase().trim();
  const now = ctx.now ?? Date.now();

  if (/\bfeedback\b/.test(text)) return feedback(text, ctx);
  if (/summar/.test(text)) return summarise(text, ctx, now);
  if (/suggest|recommend|who should (take|get|do|handle|own)|best person/.test(text)) return suggestAssignee(text, ctx, now);
  if (/on leave|leave today|off today|out today|absent|\bon holiday/.test(text)) return leaveToday(ctx, now);
  if (/attention|urgent|needs? me|what should i (do|look)|priorit/.test(text)) return attentionReply(ctx);
  if (/capacity|free|availab|bandwidth|spare|room for/.test(text)) return capacity(ctx, now);
  if (/most work|busiest|overload|heaviest|most tasks|workload/.test(text)) return mostWork(ctx);
  if (/wait|longest|oldest|stuck|pending review/.test(text)) return waitedLongest(ctx, now);
  if (/team doing|this week|how('s| is) the team|weekly|team status/.test(text)) return teamWeek(ctx, now);

  return {
    text: `Hi ${firstNameOf(ctx.managerName)}, I did not catch that. I can answer:\n${MANAGER_HELP.map((h) => `• ${h}`).join('\n')}`,
    actions: MANAGER_QUICK_CHIPS.slice(0, 3).map((label) => ({ label, to: '' })),
  };
};
