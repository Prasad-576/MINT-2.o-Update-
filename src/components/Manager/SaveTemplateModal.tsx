import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Modal from '@components/Common/Modal';
import Button from '@components/Common/Button';
import { templateNameSchema, TemplateNameFormValues } from '@services/taskSchemas';

interface SaveTemplateModalProps {
  isOpen: boolean;
  defaultName: string;
  onClose: () => void;
  onSave: (name: string) => string | null; // returns an error message or null
}

const SaveTemplateModal = ({ isOpen, defaultName, onClose, onSave }: SaveTemplateModalProps) => {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<TemplateNameFormValues>({
    resolver: zodResolver(templateNameSchema),
    values: { name: defaultName },
  });

  const submit = (v: TemplateNameFormValues) => {
    const error = onSave(v.name);
    if (error) setError('name', { message: error });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Save as template" maxWidth="max-w-md">
      <form onSubmit={handleSubmit(submit)} className="p-5 space-y-4" noValidate>
        <p className="text-[12px] text-gray-600">Saves the title, project, priority, description, subtasks and recurrence. Deadline and assignees are chosen each time.</p>
        <div>
          <label htmlFor="template-name" className="block text-[12px] font-bold text-gray-900 mb-1">Template name</label>
          <input
            id="template-name"
            {...register('name')}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'template-name-error' : undefined}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-teal-primary"
            autoFocus
          />
          {errors.name && <p id="template-name-error" className="text-[11px] text-red-600 mt-1">{errors.name.message}</p>}
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
          <Button type="button" variant="ghost" onClick={onClose} className="text-[12px]">Cancel</Button>
          <Button type="submit" className="text-[12px]">Save template</Button>
        </div>
      </form>
    </Modal>
  );
};

export default SaveTemplateModal;
