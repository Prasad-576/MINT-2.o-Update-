import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, ShieldAlert, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match',
    path: ['confirmPassword'],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

export const DemoPasswordCard: React.FC = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = () => {
    toast.success('Password change validated! (Demo only, not stored)');
    reset();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-gray-100">
        <KeyRound size={18} className="text-teal-primary" />
        <div>
          <h3 className="text-sm font-bold text-gray-900">Security & Password</h3>
          <p className="text-xs text-gray-500">Simulate changing your account password.</p>
        </div>
      </div>

      {/* Explicit Demo Only Banner */}
      <div className="mb-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
        <ShieldAlert size={16} className="text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block">Demo only, not connected to a server</span>
          <p className="text-amber-800 text-[11px] mt-0.5">
            Password changes are verified with Zod schemas for testing and evaluation purposes. 
            Credentials are never stored or transmitted to an external server in this frontend prototype.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Current Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            {...register('currentPassword')}
            className="w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
          />
          {errors.currentPassword && (
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.currentPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            New Password (min 6 characters)
          </label>
          <input
            type="password"
            placeholder="••••••••"
            {...register('newPassword')}
            className="w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
          />
          {errors.newPassword && (
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.newPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Confirm New Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            {...register('confirmPassword')}
            className="w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary"
          />
          {errors.confirmPassword && (
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-teal-primary hover:bg-teal-hover transition shadow-xs"
        >
          <CheckCircle2 size={14} /> Update Password (Demo)
        </button>
      </form>
    </div>
  );
};

