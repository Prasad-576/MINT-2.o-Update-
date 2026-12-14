import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Greeting from '@components/Dashboard/Greeting';
import StatCard from '@components/Dashboard/StatCard';
import TaskCard, { TaskData, taskToCardData } from '@components/Dashboard/TaskCard';
import DeadlineList from '@components/Dashboard/DeadlineList';
import CalendarWidget from '@components/Dashboard/CalendarWidget';
import RecognitionCard from '@components/Dashboard/RecognitionCard';
import DepartmentDocumentsCard from '@components/Dashboard/DepartmentDocumentsCard';
import { useVisibleAnnouncements } from '@hooks/useAnnouncements';
import UpcomingMeetings from '@components/Dashboard/MeetingItem';
import ChatbotWidget from '@components/Dashboard/ChatbotWidget';
import TaskDetailsModal from '@components/Dashboard/TaskDetailsModal';
import RecentTasks from '@components/Dashboard/RecentTasks';
import PerformancePanel from '@components/Dashboard/PerformancePanel';
import { AnnouncementFeedCard } from '@components/Dashboard/Announcements/AnnouncementFeedCard';
import TasksPerWeekChart from '@components/Dashboard/Charts/TasksPerWeekChart';
import OnTimeDonutChart from '@components/Dashboard/Charts/OnTimeDonutChart';
import StreakAndBadges from '@components/Dashboard/StreakAndBadges';
import PageTransition from '@components/Common/PageTransition';
import { CheckSquare, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { useTasks } from '@hooks/useTasks';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import {
  onTimePercentage,
  completedInRange,
  averageReviewTurnaroundHours,
  weeklyCompletedCounts,
  onTimeStreak,
  currentWeekSummary,
  calculateBadges,
  calculateRealAttendancePercentage,
  isOnTime,
} from '@utils/metrics';

const Dashboard = () => {
  useDocumentTitle('Dashboard');
  const [selectedTask, setSelectedTask] = useState<TaskData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { state } = useAppData();
  const announcements = useVisibleAnnouncements();
  const { user } = useAuth();
  const { myTasks, statusCounts, overdueTasks } = useTasks();

  const attendancePct = useMemo(
    () => calculateRealAttendancePercentage(state.attendance, user?.employeeId || 'emp-1'),
    [state.attendance, user?.employeeId]
  );

  // Store-computed metrics
  const completedThisWeek = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now);
    monday.setDate(diffToMonday);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    return completedInRange(myTasks, state.submissions, monday, sunday);
  }, [myTasks, state.submissions]);

  const completedThisMonth = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return completedInRange(myTasks, state.submissions, monthStart, monthEnd).length;
  }, [myTasks, state.submissions]);

  const onTimePct = useMemo(
    () => onTimePercentage(myTasks, state.submissions),
    [myTasks, state.submissions]
  );

  const reviewTurnaround = useMemo(
    () => averageReviewTurnaroundHours(state.submissions),
    [state.submissions]
  );

  const weeklySummary = useMemo(
    () => currentWeekSummary(myTasks, state.submissions),
    [myTasks, state.submissions]
  );

  const weeklyData = useMemo(
    () => weeklyCompletedCounts(myTasks, state.submissions, 8),
    [myTasks, state.submissions]
  );

  const { onTimeCount, lateCount } = useMemo(() => {
    const completed = myTasks.filter((t) => t.status === 'Completed' || t.status === 'Approved');
    const onTime = completed.filter((t) => isOnTime(t, state.submissions)).length;
    return { onTimeCount: onTime, lateCount: completed.length - onTime };
  }, [myTasks, state.submissions]);

  const streak = useMemo(
    () => onTimeStreak(myTasks, state.submissions),
    [myTasks, state.submissions]
  );

  const badges = useMemo(
    () => calculateBadges(myTasks, state.submissions, user?.employeeId || 'emp-1'),
    [myTasks, state.submissions, user?.employeeId]
  );

  // Priority tasks: active high/medium tasks, take up to 3
  const priorityTasks = myTasks
    .filter(
      (t) =>
        (t.status === 'In Progress' || t.status === 'Not Started' || t.status === 'Changes Requested') &&
        (t.priority === 'High' || t.priority === 'Medium')
    )
    .slice(0, 3);

  const displayPriorityTasks = (priorityTasks.length > 0 ? priorityTasks : myTasks.slice(0, 3)).map(
    (t) => taskToCardData(t)
  );

  return (
    <PageTransition>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        {/* Left Main Content */}
        <div className="flex flex-col">
          <Greeting />

          {/* 4 Clickable Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={<CheckSquare className="text-teal-primary" size={20} />}
              iconBg="bg-teal-primary/10"
              count={String(statusCounts.active)}
              label="Active Tasks"
              href="/dashboard/tasks?tab=Active"
            />
            <StatCard
              icon={<Clock className="text-orange-600" size={20} />}
              iconBg="bg-orange-100"
              count={String(statusCounts.pendingReview)}
              label="Pending Review"
              href="/dashboard/tasks?tab=Pending"
            />
            <StatCard
              icon={<AlertTriangle className="text-red-600" size={20} />}
              iconBg="bg-red-100"
              count={String(overdueTasks.length)}
              label="Overdue Tasks"
              href="/dashboard/tasks?overdue=true"
            />
            <StatCard
              icon={<CheckCircle className="text-emerald-600" size={20} />}
              iconBg="bg-emerald-100"
              count={String(completedThisWeek.length)}
              label="Completed This Week"
              href="/dashboard/tasks?tab=Completed"
            />
          </div>

          {/* Performance & Insights Panel */}
          <PerformancePanel
            onTimePct={onTimePct}
            completedThisMonth={completedThisMonth}
            reviewTurnaroundHours={reviewTurnaround}
            attendancePct={attendancePct}
            weeklySummarySentence={weeklySummary.sentence}
          />

          {/* Two Hand-Built SVG Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <TasksPerWeekChart data={weeklyData} />
            <OnTimeDonutChart onTimeCount={onTimeCount} lateCount={lateCount} />
          </div>

          {/* Streak and Badges */}
          <StreakAndBadges streak={streak} badges={badges} />

          {/* Priority Tasks */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-gray-900">Today's priority tasks</h2>
              <Link
                to="/dashboard/tasks"
                className="text-sm font-semibold text-teal-primary hover:text-teal-hover"
              >
                View all
              </Link>
            </div>
            {displayPriorityTasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {displayPriorityTasks.map((task, idx) => (
                  <TaskCard
                    key={`${task.title}-${idx}`}
                    task={task}
                    onContinue={() => {
                      setSelectedTask(task);
                      setIsModalOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center bg-white rounded-xl border border-gray-100 text-xs text-gray-500">
                No priority tasks scheduled for today.
              </div>
            )}
          </div>

          {/* Company Announcements Feed Card */}
          <AnnouncementFeedCard announcements={announcements} />
          <DepartmentDocumentsCard />

          {/* Upcoming Deadlines */}
          <div className="mb-8">
            <DeadlineList />
          </div>

          {/* Recent Tasks */}
          <RecentTasks />
        </div>

        {/* Right Sidebar */}
        <div className="flex flex-col gap-6">
          <RecognitionCard />
          <CalendarWidget />
          <UpcomingMeetings />
          <ChatbotWidget />
        </div>

        <TaskDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          task={selectedTask}
        />
      </div>
    </PageTransition>
  );
};

export default Dashboard;
