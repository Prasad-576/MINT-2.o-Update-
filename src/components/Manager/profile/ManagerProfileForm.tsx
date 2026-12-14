import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Building2, Calendar, Save, Users } from 'lucide-react';
import { managerProfileSchema, ManagerProfileValues } from '@services/managerProfileService';

interface Props {
  initial: ManagerProfileValues;
  department: string;
  joinDate: string;
  teamSize: number;
  onSave: (values: ManagerProfileValues) => void;
}

const inputCls =
  'w-full text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary';

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} className="text-xs text-rose-600 mt-1 flex items-center gap-1">
      <AlertCircle size={12} aria-hidden="true" /> {message}
    </p>
  ) : null;

/** Manager version of the employee ProfileForm: same layout, manager fields instead of skills. */
const ManagerProfileForm = ({ initial, department, joinDate, teamSize, onSave }: Props) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ManagerProfileValues>({ resolver: zodResolver(managerProfileSchema), defaultValues: initial });
  const bio = watch('bio') || '';

  const field = (name: keyof ManagerProfileValues, label: string, placeholder?: string) => (
    <div>
      <label htmlFor={`mp-${name}`} className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
      <input
        id={`mp-${name}`}
        type="text"
        placeholder={placeholder}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `mp-${name}-error` : undefined}
        {...register(name)}
        className={inputCls}
      />
      <FieldError id={`mp-${name}-error`} message={errors[name]?.message} />
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6" noValidate>
      <div className="bg-gray-50/70 rounded-xl border border-gray-200/80 p-4">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Employment record (official)</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            { icon: <Building2 size={16} className="text-teal-primary shrink-0" aria-hidden="true" />, label: 'Department', value: department },
            { icon: <Users size={16} className="text-teal-primary shrink-0" aria-hidden="true" />, label: 'Direct reports', value: String(teamSize) },
            { icon: <Calendar size={16} className="text-teal-primary shrink-0" aria-hidden="true" />, label: 'Join date', value: joinDate },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              {item.icon}
              <div>
                <span className="text-gray-400 block text-[10px]">{item.label}</span>
                <strong className="text-gray-800">{item.value}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {field('name', 'Full name')}
        {field('title', 'Job title', 'e.g. Marketing Department Manager')}
        {field('phone', 'Phone number')}
        {field('workingHours', 'Working hours', 'e.g. Mon–Fri, 9:00–17:30')}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="mp-bio" className="block text-xs font-semibold text-gray-700">Bio</label>
          <span className={`text-[11px] ${bio.length > 280 ? 'text-rose-600 font-bold' : 'text-gray-400'}`}>{bio.length} / 280</span>
        </div>
        <textarea
          id="mp-bio"
          rows={3}
          maxLength={280}
          aria-invalid={!!errors.bio}
          aria-describedby={errors.bio ? 'mp-bio-error' : undefined}
          {...register('bio')}
          placeholder="A short intro for your team: what you look after and how to reach you."
          className={inputCls}
        />
        <FieldError id="mp-bio-error" message={errors.bio?.message} />
      </div>

      <div className="pt-2 border-t border-gray-100 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold text-white bg-teal-primary hover:bg-teal-hover transition shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2"
        >
          <Save size={14} aria-hidden="true" />
          Save profile
        </button>
      </div>
    </form>
  );
};

export default ManagerProfileForm;
