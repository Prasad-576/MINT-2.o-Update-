import { UseFormRegisterReturn } from 'react-hook-form';
import FeedbackSnippetPicker from './FeedbackSnippetPicker';

interface FeedbackTextareaProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  error?: string;
  registration: UseFormRegisterReturn;
  /** Called with the chosen snippet so the form can append it to the field. */
  onUseSnippet: (text: string) => void;
}

/** Labelled textarea with inline error and the saved-snippets dropdown. */
const FeedbackTextarea = ({
  id,
  label,
  required,
  hint,
  placeholder,
  error,
  registration,
  onUseSnippet,
}: FeedbackTextareaProps) => (
  <div>
    <div className="flex items-center justify-between mb-1">
      <label htmlFor={id} className="text-[12px] font-bold text-gray-900">
        {label} {required ? <span className="text-red-600">*</span> : <span className="text-gray-400 font-normal">(optional)</span>}
      </label>
      <FeedbackSnippetPicker onUse={onUseSnippet} />
    </div>
    <textarea
      id={id}
      {...registration}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      className={`w-full px-3 py-2 min-h-[90px] rounded-lg border text-[12px] text-gray-700 bg-gray-50 focus:bg-white resize-y focus:outline-none focus:ring-2 focus:ring-teal-primary focus:border-transparent ${
        error ? 'border-red-300' : 'border-gray-200'
      }`}
    />
    {error ? (
      <p id={`${id}-error`} className="text-[11px] text-red-600 font-medium mt-1">{error}</p>
    ) : (
      hint && <p id={`${id}-hint`} className="text-[11px] text-gray-400 mt-1">{hint}</p>
    )}
  </div>
);

export default FeedbackTextarea;

