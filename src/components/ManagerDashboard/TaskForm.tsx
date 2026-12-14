import { UseFormReturn } from 'react-hook-form';
import TaskExtrasFields from '../Manager/TaskExtrasFields';
import { AssignTaskFormValues } from '@services/taskSchemas';

interface TaskFormProps {
  form: UseFormReturn<AssignTaskFormValues>;
  /** Existing team projects, offered as suggestions. */
  projects: string[];
  /** yyyy-mm-dd for the date input's min. */
  minDate: string;
}

const inputClass =
  'w-full px-3 py-2 rounded-lg border hover:border-blue-300 focus:ring-2 focus:ring-blue-100 focus:border-teal-primary outline-none transition-all duration-200 bg-white text-[13px]';
const labelClass = 'block text-[12px] font-semibold text-gray-700 mb-1.5';

export const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? <p id={id} className="text-[11px] text-red-600 font-medium mt-1">{message}</p> : null;

/** Task fields of the assign form. Logic lives in AssignTaskForm (react-hook-form + zod). */
const TaskForm = ({ form, projects, minDate }: TaskFormProps) => {
  const { register, formState: { errors } } = form;
  const border = (hasError: boolean) => (hasError ? 'border-red-300' : 'border-gray-200');
  const describe = (field: string, hasError: boolean) => (hasError ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {});

  return (
    <div className="h-full flex flex-col">
      <div className="space-y-4 flex-1 flex flex-col">
        <div>
          <label htmlFor="title" className={labelClass}>Task Title</label>
          <input
            id="title"
            type="text"
            {...register('title')}
            {...describe('title', !!errors.title)}
            placeholder="e.g. Design social media assets for launch"
            className={`${inputClass} ${border(!!errors.title)}`}
          />
          <FieldError id="title-error" message={errors.title?.message} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="project" className={labelClass}>Project</label>
            <input
              id="project"
              list="project-options"
              {...register('project')}
              {...describe('project', !!errors.project)}
              placeholder="Choose or type a project"
              className={`${inputClass} ${border(!!errors.project)}`}
            />
            <datalist id="project-options">
              {projects.map((p) => <option key={p} value={p} />)}
            </datalist>
            <FieldError id="project-error" message={errors.project?.message} />
          </div>
          <div>
            <label htmlFor="priority" className={labelClass}>Priority</label>
            <select
              id="priority"
              {...register('priority')}
              {...describe('priority', !!errors.priority)}
              className={`${inputClass} ${border(!!errors.priority)} appearance-none cursor-pointer`}
            >
              <option value="" disabled>Select priority...</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            <FieldError id="priority-error" message={errors.priority?.message} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="deadlineDate" className={labelClass}>Deadline Date</label>
            <input
              id="deadlineDate"
              type="date"
              min={minDate}
              {...register('deadlineDate')}
              {...describe('deadlineDate', !!errors.deadlineDate)}
              className={`${inputClass} ${border(!!errors.deadlineDate)} text-gray-700 cursor-pointer`}
            />
            <FieldError id="deadlineDate-error" message={errors.deadlineDate?.message} />
          </div>
          <div>
            <label htmlFor="deadlineTime" className={labelClass}>Deadline Time</label>
            <input
              id="deadlineTime"
              type="time"
              {...register('deadlineTime')}
              {...describe('deadlineTime', !!errors.deadlineTime)}
              className={`${inputClass} ${border(!!errors.deadlineTime)} text-gray-700 cursor-pointer`}
            />
            <FieldError id="deadlineTime-error" message={errors.deadlineTime?.message} />
          </div>
        </div>

        <div className="flex flex-col">
          <label htmlFor="description" className={labelClass}>Task Description</label>
          <textarea
            id="description"
            {...register('description')}
            {...describe('description', !!errors.description)}
            placeholder="Provide a detailed description of the task requirements..."
            className={`${inputClass} ${border(!!errors.description)} min-h-[80px] resize-none`}
          />
          <FieldError id="description-error" message={errors.description?.message} />
        </div>

        <TaskExtrasFields form={form} />
      </div>
    </div>
  );
};

export default TaskForm;
