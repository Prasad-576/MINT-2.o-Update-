import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Button from '../../Common/Button';
import { Task } from '../../../types/task';
import { useAppData } from '@hooks/useAppData';
import { formatDate } from '@utils/date';
import {
  Play,
  Square,
  Clock,
  Plus,
  AlertCircle,
  Calendar,
  History,
} from 'lucide-react';

const formatDuration = (totalMinutes: number): string => {
  if (totalMinutes <= 0) return '0m';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
};

const formatSeconds = (totalSeconds: number): string => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const TaskTimeTab = ({ task }: { task: Task }) => {
  const { state, startTimer, stopTimer, addTimeEntry } = useAppData();

  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualNote, setManualNote] = useState('');
  const [showSwitchModal, setShowSwitchModal] = useState(false);

  const runningTimer = state.runningTimer;
  const isThisTaskRunning = runningTimer?.taskId === task.id;
  const otherRunningTask =
    runningTimer && runningTimer.taskId !== task.id
      ? state.tasks.find((t) => t.id === runningTimer.taskId)
      : null;

  // Live timer tick
  useEffect(() => {
    if (!isThisTaskRunning || !runningTimer) {
      setSecondsElapsed(0);
      return;
    }

    const startTime = new Date(runningTimer.startedAt).getTime();
    const tick = () => {
      setSecondsElapsed(Math.max(0, Math.floor((Date.now() - startTime) / 1000)));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isThisTaskRunning, runningTimer]);

  // Calculations for Totals
  const loggedTaskMinutes = (task.timeEntries || []).reduce(
    (acc, curr) => acc + (curr.minutes || 0),
    0
  );
  const currentRunningMinutes = isThisTaskRunning ? Math.floor(secondsElapsed / 60) : 0;
  const totalTaskMinutes = loggedTaskMinutes + currentRunningMinutes;

  // Calculate this week's total across all tasks
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diffToMonday);
  monday.setHours(0, 0, 0, 0);
  const weekStartMs = monday.getTime();

  const totalWeekMinutes = state.tasks.reduce((sum, t) => {
    const taskWeekMinutes = (t.timeEntries || []).reduce((tSum, entry) => {
      const entryTime = new Date(entry.startedAt).getTime();
      return entryTime >= weekStartMs ? tSum + (entry.minutes || 0) : tSum;
    }, 0);
    return sum + taskWeekMinutes;
  }, 0) + currentRunningMinutes;

  const handleStartClick = () => {
    if (otherRunningTask) {
      setShowSwitchModal(true);
      return;
    }
    startTimer(task.id);
    toast.success('Timer started');
  };

  const handleConfirmSwitch = () => {
    if (otherRunningTask) {
      stopTimer(otherRunningTask.id, 'Switched to another task');
    }
    startTimer(task.id);
    setShowSwitchModal(false);
    toast.success(`Stopped previous timer and started tracking "${task.title}"`);
  };

  const handleStopClick = () => {
    stopTimer(task.id, 'Live timer tracked');
    toast.success('Timer stopped and time entry logged');
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(manualMinutes, 10);
    if (isNaN(mins) || mins <= 0) {
      toast.error('Please enter a valid number of minutes (greater than 0).');
      return;
    }
    addTimeEntry(task.id, mins, manualNote.trim() || undefined);
    setManualMinutes('');
    setManualNote('');
    toast.success(`Logged ${mins} minute(s) successfully!`);
  };

  return (
    <div className="space-y-5">
      {/* Timer Card & Totals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Live Timer Control */}
        <div className="p-4 rounded-xl border border-teal-100 bg-teal-50/30 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wide">
                Live Stopwatch
              </span>
              {isThisTaskRunning && (
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Running
                </span>
              )}
            </div>
            <div className="text-2xl font-mono font-bold text-gray-900 mb-3 tracking-wider">
              {formatSeconds(secondsElapsed)}
            </div>
          </div>

          <div>
            {isThisTaskRunning ? (
              <Button
                type="button"
                onClick={handleStopClick}
                className="w-full bg-red-600 hover:bg-red-700 text-white text-xs py-2 flex items-center justify-center gap-1.5 shadow-sm shadow-red-600/20"
              >
                <Square size={13} /> Stop Timer
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleStartClick}
                className="w-full bg-teal-primary hover:bg-teal-hover text-white text-xs py-2 flex items-center justify-center gap-1.5 shadow-sm shadow-teal-primary/20"
              >
                <Play size={13} /> Start Timer
              </Button>
            )}
          </div>
        </div>

        {/* Task Total Card */}
        <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">
            <Clock size={13} className="text-gray-400" />
            <span>Task Total Time</span>
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-gray-900">{formatDuration(totalTaskMinutes)}</span>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {(task.timeEntries || []).length} logged entries
            </p>
          </div>
          <span className="text-[10px] text-gray-400">Tracked for this deliverable</span>
        </div>

        {/* This Week's Total Card */}
        <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">
            <Calendar size={13} className="text-gray-400" />
            <span>This Week's Total</span>
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-indigo-700">{formatDuration(totalWeekMinutes)}</span>
            <p className="text-[11px] text-gray-500 mt-0.5">Across all your tasks</p>
          </div>
          <span className="text-[10px] text-gray-400">Resets every Monday</span>
        </div>
      </div>

      {/* Manual Entry Form */}
      <div className="p-3.5 bg-white rounded-xl border border-gray-200 shadow-2xs">
        <h4 className="text-xs font-bold text-gray-900 mb-2.5 flex items-center gap-1.5">
          <Plus size={14} className="text-teal-primary" /> Add Manual Time Entry
        </h4>
        <form onSubmit={handleAddManual} className="flex flex-col sm:flex-row gap-2.5 items-end">
          <div className="w-full sm:w-36">
            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
              Minutes <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="1440"
              value={manualMinutes}
              onChange={(e) => setManualMinutes(e.target.value)}
              placeholder="e.g. 45"
              className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary/30"
            />
          </div>

          <div className="w-full sm:flex-1">
            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
              Work Note (optional)
            </label>
            <input
              type="text"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder="What did you work on?"
              className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary/30"
            />
          </div>

          <Button type="submit" variant="primary" className="w-full sm:w-auto text-xs py-2 px-4 shadow-sm shrink-0">
            Log Time
          </Button>
        </form>
      </div>

      {/* Time Entries History */}
      <div>
        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-2.5 flex items-center gap-1.5">
          <History size={14} className="text-gray-400" /> Logged Entries ({ (task.timeEntries || []).length })
        </h4>

        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          {(task.timeEntries || []).map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between p-2.5 bg-gray-50/70 border border-gray-100 rounded-lg text-xs"
            >
              <div>
                <p className="font-semibold text-gray-800">{entry.note || 'Work session'}</p>
                <p className="text-[10px] text-gray-400">{formatDate(entry.startedAt)}</p>
              </div>
              <span className="font-bold text-teal-primary bg-white px-2.5 py-1 rounded-md border border-gray-200 text-xs">
                {formatDuration(entry.minutes || 0)}
              </span>
            </div>
          ))}

          {(!task.timeEntries || task.timeEntries.length === 0) && (
            <div className="text-center py-6 text-gray-400 bg-gray-50/40 rounded-xl border border-dashed border-gray-200">
              <p className="text-xs">No time logged yet for this task.</p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal when switching timer */}
      {showSwitchModal && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-start gap-2.5 mb-2.5">
            <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-amber-900">Active Timer Conflict</h5>
              <p className="text-xs text-amber-800 leading-relaxed mt-0.5">
                A timer is currently running for <strong>"{otherRunningTask?.title}"</strong>.
                Only one timer can be active at a time. Stop it and start tracking this task?
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" className="text-xs py-1" onClick={() => setShowSwitchModal(false)}>
              Keep Existing
            </Button>
            <Button
              type="button"
              variant="primary"
              className="text-xs py-1 px-3 bg-amber-600 hover:bg-amber-700"
              onClick={handleConfirmSwitch}
            >
              Switch Timer
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskTimeTab;

