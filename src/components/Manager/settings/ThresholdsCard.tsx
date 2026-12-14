import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Hourglass, Save } from 'lucide-react';
import { thresholdsSchema, ThresholdValues } from '@services/managerSettingsService';

interface Props {
  values: ThresholdValues;
  onSave: (values: ThresholdValues) => void;
}

const inputCls =
  'w-28 text-xs rounded-lg border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary';

/** Amber and red waiting thresholds in whole hours (amber < red). Used by every waiting badge and the Attention panel. */
const ThresholdsCard = ({ values, onSave }: Props) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<ThresholdValues>({ resolver: zodResolver(thresholdsSchema), defaultValues: values });

  const submit = (v: ThresholdValues) => {
    onSave(v);
    reset(v);
  };

  const input = (name: keyof ThresholdValues, label: string, swatch: string) => (
    <div>
      <label htmlFor={`th-${name}`} className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1">
        <span className={`inline-block w-2.5 h-2.5 rounded-sm ${swatch}`} aria-hidden="true" /> {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={`th-${name}`}
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `th-${name}-error` : undefined}
          {...register(name, { valueAsNumber: true })}
          className={inputCls}
        />
        <span className="text-xs text-gray-500">hours</span>
      </div>
      {errors[name] && (
        <p id={`th-${name}-error`} className="text-xs text-rose-600 mt-1 flex items-center gap-1">
          <AlertCircle size={12} aria-hidden="true" /> {errors[name]?.message}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-gray-100">
        <Hourglass size={18} className="text-teal-primary" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold text-gray-900">Review waiting thresholds</h2>
          <p className="text-xs text-gray-500">When a submission's waiting badge turns amber and red, on the review pages and the dashboard Attention panel.</p>
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        {input('amberHours', 'Amber from', 'bg-amber-400')}
        {input('redHours', 'Red from', 'bg-red-500')}
      </div>
      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={!isDirty}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-teal-primary hover:bg-teal-hover disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2"
        >
          <Save size={14} aria-hidden="true" /> Save thresholds
        </button>
      </div>
    </form>
  );
};

export default ThresholdsCard;
