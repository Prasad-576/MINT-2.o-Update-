import React, { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send, AlertCircle, Info, Calendar } from 'lucide-react';
import { LeaveType, LeaveRequest, LeaveBalance } from '../../../types/leave';
import {
  calculateLeaveDays,
  validateLeaveRequest,
  leaveSchema,
  LeaveFormData,
} from '@services/leaveService';
import toast from 'react-hot-toast';

interface LeaveRequestFormProps {
  employeeId: string;
  balances: LeaveBalance;
  existingRequests: LeaveRequest[];
  onSubmitRequest: (request: LeaveRequest) => void;
}

export const LeaveRequestForm: React.FC<LeaveRequestFormProps> = ({
  employeeId,
  balances,
  existingRequests,
  onSubmitRequest,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeaveFormData>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      type: 'Casual',
      fromDate: todayStr,
      toDate: todayStr,
      halfDay: false,
      reason: '',
    },
  });

  const selectedType = watch('type');
  const fromDate = watch('fromDate');
  const toDate = watch('toDate');
  const halfDay = watch('halfDay');

  const handleHalfDayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue('halfDay', e.target.checked);
    if (e.target.checked && fromDate) setValue('toDate', fromDate);
  };

  const calculatedDays = useMemo(
    () => (fromDate && toDate ? calculateLeaveDays(fromDate, toDate, halfDay) : 0),
    [fromDate, toDate, halfDay]
  );
  const availableBalance = balances[selectedType] ?? 0;

  const onFormSubmit = (data: LeaveFormData) => {
    const val = validateLeaveRequest({ employeeId, ...data }, existingRequests, balances);
    if (!val.valid) {
      toast.error(val.error || 'Failed to submit leave request');
      return;
    }

    const newRequest: LeaveRequest = {
      id: `leave-${Date.now()}`,
      employeeId,
      type: data.type,
      fromDate: data.fromDate,
      toDate: data.toDate,
      halfDay: data.halfDay,
      reason: data.reason.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    onSubmitRequest(newRequest);
    toast.success('Leave request submitted to manager for approval!');
    reset({ type: 'Casual', fromDate: todayStr, toDate: todayStr, halfDay: false, reason: '' });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-gray-100">
        <Calendar size={18} className="text-teal-primary" />
        <h3 className="text-base font-bold text-gray-900">Apply for Leave</h3>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        {/* Leave Type Select */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Leave Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['Casual', 'Sick', 'Earned'] as LeaveType[]).map((t) => (
              <label
                key={t}
                className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                  selectedType === t
                    ? 'border-teal-primary bg-teal-50/60 text-teal-900 ring-1 ring-teal-primary'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  value={t}
                  {...register('type')}
                  className="sr-only"
                />
                <span>{t} Leave</span>
                <span className="text-[10px] text-gray-400 mt-0.5">
                  Bal: {balances[t] ?? 0}d
                </span>
              </label>
            ))}
          </div>
          {errors.type && (
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.type.message}
            </p>
          )}
        </div>

        {/* Date Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              From Date
            </label>
            <input
              type="date"
              min={todayStr}
              {...register('fromDate')}
              onChange={(e) => {
                register('fromDate').onChange(e);
                if (halfDay) setValue('toDate', e.target.value);
              }}
              className="w-full text-xs rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
            />
            {errors.fromDate && (
              <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.fromDate.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              To Date
            </label>
            <input
              type="date"
              min={fromDate || todayStr}
              disabled={halfDay}
              {...register('toDate')}
              className={`w-full text-xs rounded-lg border px-3 py-2 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary ${
                halfDay ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed' : 'border-gray-300'
              }`}
            />
            {errors.toDate && (
              <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.toDate.message}
              </p>
            )}
          </div>
        </div>

        {/* Half Day Checkbox */}
        <div className="flex items-center gap-2">
          <input
            id="halfDayToggle"
            type="checkbox"
            checked={halfDay}
            onChange={handleHalfDayChange}
            className="w-4 h-4 rounded text-teal-primary border-gray-300 focus:ring-teal-primary"
          />
          <label htmlFor="halfDayToggle" className="text-xs font-medium text-gray-700 select-none cursor-pointer">
            Half-day request (counts as 0.5 day)
          </label>
        </div>

        {/* Calculated Days & Validation Notice */}
        <div className="p-3 rounded-lg bg-gray-50 border border-gray-200/80 text-xs flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-gray-600">
            <Info size={14} className="text-teal-primary" />
            <span>Duration: <strong className="text-gray-900">{calculatedDays} working day(s)</strong></span>
          </div>
          <span
            className={`font-semibold ${
              calculatedDays > availableBalance ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {calculatedDays > availableBalance
              ? `Exceeds balance (${availableBalance} left)`
              : `Balance remaining after: ${availableBalance - calculatedDays}d`}
          </span>
        </div>

        {/* Reason Textarea */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Reason for Leave (min 5 characters)
          </label>
          <textarea
            rows={3}
            placeholder="e.g. Attending family wedding, doctor appointment, seasonal fever..."
            {...register('reason')}
            className="w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
          />
          {errors.reason && (
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.reason.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || calculatedDays <= 0 || calculatedDays > availableBalance}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold text-white transition shadow-xs ${
            calculatedDays <= 0 || calculatedDays > availableBalance
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-teal-primary hover:bg-teal-hover active:scale-[0.99]'
          }`}
        >
          <Send size={14} />
          Submit Leave Request
        </button>
      </form>
    </div>
  );
};
