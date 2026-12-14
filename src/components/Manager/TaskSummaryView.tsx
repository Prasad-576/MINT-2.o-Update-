import { Ban, CalendarClock, History, Pencil, Link as LinkIcon, Paperclip } from 'lucide-react';
import Badge from '@components/Common/Badge';
import ProgressBar from '@components/Common/ProgressBar';
import { Task } from '../../types/task';
import { formatDate, formatTime, formatRelativeTime } from '@utils/date';
import { personName } from '@utils/people';
import { priorityColor, taskStatusColor } from '@utils/reviewStatus';

const H = ({ children }: { children: string }) => (
  <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">{children}</h4>
);

/** Read-only task view for managers, and for anyone viewing a cancelled task. */
const TaskSummaryView = ({ task }: { task: Task }) => {
  const cancelled = task.status === 'Cancelled';
  return (
    <div className={`space-y-4 ${cancelled ? 'opacity-90' : ''}`}>
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <Badge color={taskStatusColor(task.status)}>{task.status}</Badge>
          <Badge color={priorityColor(task.priority)}>{task.priority} priority</Badge>
          {task.editedAt && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
              <Pencil size={10} aria-hidden="true" /> Edited {formatRelativeTime(task.editedAt)}
            </span>
          )}
          <span className="text-[11px] text-gray-400">{task.project} · {task.department}</span>
        </div>
        <h2 className={`text-xl font-bold leading-tight ${cancelled ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{task.title}</h2>
        <p className="text-[12px] text-gray-500 mt-1">
          Assigned to <strong className="text-gray-700">{personName(task.assigneeId)}</strong> by {personName(task.assignedById)} on {formatDate(task.assignedAt)} · due {formatDate(task.dueAt)} at {formatTime(task.dueAt)}
        </p>
      </div>

      {cancelled && (
        <div className="flex gap-2 p-3 rounded-lg bg-gray-100 border border-gray-200 text-[12px] text-gray-700">
          <Ban size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
          <p>Cancelled {task.cancelledAt ? formatDate(task.cancelledAt) : ''}{task.cancelReason ? `: ${task.cancelReason}` : ''}. This task is read-only.</p>
        </div>
      )}

      <div><H>Description</H><p className="text-xs text-gray-700 leading-relaxed bg-gray-50/70 p-3 rounded-xl border border-gray-100 whitespace-pre-wrap">{task.description || 'No description provided.'}</p></div>

      <div>
        <H>Progress</H>
        <div className="flex items-center gap-2"><div className="flex-1"><ProgressBar progress={task.progress} height="h-2" /></div><span className="text-xs font-bold text-teal-primary">{task.progress}%</span></div>
        {(task.subtasks?.length ?? 0) > 0 && (
          <ul className="mt-2 space-y-1">
            {task.subtasks?.map((s) => (
              <li key={s.id} className="text-[12px] text-gray-700 flex items-center gap-1.5">
                <span aria-hidden="true">{s.done ? '☑' : '☐'}</span>
                <span className={s.done ? 'line-through text-gray-400' : ''}>{s.title}</span>
                <span className="sr-only">{s.done ? '(done)' : '(not done)'}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {((task.links?.length ?? 0) > 0 || (task.attachments?.length ?? 0) > 0) && (
        <div className="flex flex-wrap gap-2">
          {task.links?.map((l) => (
            <a key={l} href={l} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-teal-primary hover:underline bg-teal-primary/5 px-2 py-1 rounded-md break-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
              <LinkIcon size={11} aria-hidden="true" />{l}
            </a>
          ))}
          {task.attachments?.map((a, i) => (
            <span key={`${a.name}-${i}`} className="inline-flex items-center gap-1 text-[11px] text-gray-700 bg-gray-100 px-2 py-1 rounded-md">
              <Paperclip size={11} aria-hidden="true" />{a.name} · {a.size}
            </span>
          ))}
        </div>
      )}

      {task.extensionHistory.length > 0 && (
        <div>
          <H>Deadline changes</H>
          <ul className="space-y-1.5">
            {task.extensionHistory.map((e, i) => (
              <li key={i} className="flex gap-2 text-[12px] text-gray-700">
                <CalendarClock size={13} className="text-gray-400 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{formatDate(e.from)} → <strong>{formatDate(e.to)}</strong> by {personName(e.byId)} on {formatDate(e.at)}: {e.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <H>History</H>
        {(task.activities?.length ?? 0) === 0 ? (
          <p className="text-[12px] text-gray-500">No history yet.</p>
        ) : (
          <ul className="space-y-1.5 max-h-48 overflow-y-auto">
            {task.activities?.map((a) => (
              <li key={a.id} className="flex gap-2 text-[12px] text-gray-700">
                <History size={13} className="text-gray-400 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{a.description} <span className="text-gray-400">· {formatRelativeTime(a.at)}{a.byId ? ` · ${personName(a.byId, '')}` : ''}</span></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default TaskSummaryView;
