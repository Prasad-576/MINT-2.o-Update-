import React, { useState, useEffect } from 'react';
import { Clock, LogIn, LogOut, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { AttendanceRecord } from '../../../types/attendance';
import toast from 'react-hot-toast';

export const CheckInOutCard: React.FC = () => {
  const { state, checkIn, checkOut } = useAppData();
  const { user } = useAuth();
  const employeeId = user?.employeeId || 'emp-1';

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = state.attendance.find(
    (r: AttendanceRecord) => r.employeeId === employeeId && r.date === todayStr
  );

  const hasCheckedIn = Boolean(todayRecord?.checkInAt);
  const hasCheckedOut = Boolean(todayRecord?.checkOutAt);

  const handleCheckIn = () => {
    if (hasCheckedIn) {
      toast.error('You have already checked in today.');
      return;
    }
    const now = new Date();
    checkIn(employeeId, now.toISOString());
    const isLate = now.getHours() > 10 || (now.getHours() === 10 && now.getMinutes() > 0);
    if (isLate) {
      toast('Checked in after 10:00 AM (Marked as Late)', { icon: '⚠️' });
    } else {
      toast.success('Successfully checked in for today!');
    }
  };

  const handleCheckOut = () => {
    if (!hasCheckedIn) {
      toast.error('Please check in first before checking out.');
      return;
    }
    if (hasCheckedOut) {
      toast.error('You have already checked out today.');
      return;
    }
    checkOut(employeeId, new Date().toISOString());
    toast.success('Successfully checked out. Have a great evening!');
  };

  const formatTimeStr = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-primary/10 flex items-center justify-center text-teal-primary">
              <Clock size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Live Time & Punch</h3>
              <p className="text-xs text-gray-500">
                {currentTime.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        </div>

        {/* Big Running Clock */}
        <div className="py-4 text-center">
          <div className="text-3xl font-extrabold text-gray-900 font-mono tracking-tight">
            {currentTime.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })}
          </div>
          <p className="text-xs text-gray-400 mt-1">Standard shift begins 09:00 AM • Grace period until 10:00 AM</p>
        </div>

        {/* Today's Status Banner */}
        <div className="mb-4 p-3 rounded-lg bg-gray-50 border border-gray-200/60 text-xs flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Status Today:</span>
            {hasCheckedOut ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <CheckCircle2 size={12} /> Shift Completed
              </span>
            ) : hasCheckedIn ? (
              <span
                className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded border ${
                  todayRecord?.status === 'Late'
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-emerald-700 bg-emerald-50 border-emerald-200'
                }`}
              >
                {todayRecord?.status === 'Late' ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
                {todayRecord?.status === 'Late' ? 'Checked In (Late)' : 'Checked In (On Time)'}
              </span>
            ) : (
              <span className="font-medium text-gray-500">Not Checked In</span>
            )}
          </div>
          <div className="flex items-center justify-between text-gray-600">
            <span>In: <strong className="text-gray-900">{formatTimeStr(todayRecord?.checkInAt)}</strong></span>
            <span>Out: <strong className="text-gray-900">{formatTimeStr(todayRecord?.checkOutAt)}</strong></span>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={handleCheckIn}
          disabled={hasCheckedIn}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition shadow-xs ${
            hasCheckedIn
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-teal-primary text-white hover:bg-teal-hover active:scale-[0.98]'
          }`}
          aria-label="Check in for today"
        >
          <LogIn size={14} />
          {hasCheckedIn ? 'Checked In' : 'Check In'}
        </button>

        <button
          type="button"
          onClick={handleCheckOut}
          disabled={!hasCheckedIn || hasCheckedOut}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition border shadow-xs ${
            !hasCheckedIn || hasCheckedOut
              ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
              : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50 active:scale-[0.98]'
          }`}
          aria-label="Check out for today"
        >
          <LogOut size={14} />
          {hasCheckedOut ? 'Checked Out' : 'Check Out'}
        </button>
      </div>
    </div>
  );
};
