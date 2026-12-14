import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import Button from '../Common/Button';
import SubmissionAttachments from './SubmissionAttachments';
import { Task } from '../../types/task';
import { SubmissionAttachment } from '../../types/submission';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { submissionService } from '@services/submissionService';
import { Trash2, ExternalLink, Plus } from 'lucide-react';

export interface TaskSubmissionFormProps {
  task: Task;
  onSubmitted?: () => void;
}

const submissionSchema = z.object({
  workCompleted: z.string().min(10, 'Work completed summary must be at least 10 characters.'),
  challengesFaced: z.string().optional(),
  remainingWork: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type SubmissionFormData = z.infer<typeof submissionSchema>;

export const TaskSubmissionForm = ({ task, onSubmitted }: TaskSubmissionFormProps) => {
  const { state, submitWork, resubmitWork } = useAppData();
  const { user } = useAuth();

  const [attachments, setAttachments] = useState<SubmissionAttachment[]>([]);
  const [links, setLinks] = useState<string[]>([]);
  const [currentLinkInput, setCurrentLinkInput] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const matchedSubmission = state.submissions.find((s) => s.taskId === task.id);
  const isApproved = task.status === 'Completed' || task.status === 'Approved';
  const isChangesRequested = task.status === 'Changes Requested';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubmissionFormData>({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      workCompleted: '',
      challengesFaced: '',
      remainingWork: '',
      additionalNotes: '',
    },
  });

  useEffect(() => {
    setIsConfirming(false);
    reset({
      workCompleted: matchedSubmission?.workCompleted || '',
      challengesFaced: matchedSubmission?.challengesFaced || '',
      remainingWork: matchedSubmission?.remainingWork || '',
      additionalNotes: matchedSubmission?.additionalNotes || '',
    });
    setLinks(matchedSubmission?.links || []);
    setAttachments(matchedSubmission?.attachments || []);
  }, [matchedSubmission, reset]);

  const handleAddLink = () => {
    if (currentLinkInput.trim()) {
      setLinks((prev) => [...prev, currentLinkInput.trim()]);
      setCurrentLinkInput('');
      setShowLinkInput(false);
    }
  };

  const removeLink = (index: number) => {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const executeFinalSubmit = (data: SubmissionFormData) => {
    const employeeId = user?.employeeId || 'emp-1';
    const employeeName = user?.name || 'Employee';

    if (isChangesRequested && matchedSubmission) {
      const resubmitted = submissionService.resubmitWork(matchedSubmission, {
        employeeName,
        ...data,
        links,
        attachments,
      });
      resubmitWork(resubmitted);
      toast.success('Work resubmitted for manager review!');
    } else {
      const newSubmission = submissionService.createSubmission({
        taskId: task.id,
        employeeId,
        employeeName,
        ...data,
        links,
        attachments,
      });
      submitWork(newSubmission);
      toast.success('Work submitted successfully!');
    }

    setIsConfirming(false);
    onSubmitted?.();
  };

  return (
    <form id="submission-form" onSubmit={handleSubmit(() => setIsConfirming(true))} className="space-y-4">
      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Deliverable Submission</h4>

      <div>
        <label className="block text-xs font-bold text-gray-900 mb-1">
          Work Completed <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register('workCompleted')}
          disabled={isApproved}
          rows={3}
          placeholder="Detail the work accomplished, features built, or deliverables created..."
          className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-teal-primary focus:outline-none disabled:bg-gray-100"
        />
        {errors.workCompleted && (
          <p className="text-[11px] text-red-600 mt-1">{errors.workCompleted.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Challenges Faced</label>
          <textarea {...register('challengesFaced')} disabled={isApproved} rows={2} placeholder="Roadblocks encountered..." className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-teal-primary focus:outline-none disabled:bg-gray-100" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Remaining Work</label>
          <textarea {...register('remainingWork')} disabled={isApproved} rows={2} placeholder="Follow-up tasks..." className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-teal-primary focus:outline-none disabled:bg-gray-100" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">Additional Notes</label>
        <input
          type="text"
          {...register('additionalNotes')}
          disabled={isApproved}
          placeholder="E.g., PR link or staging URL"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-teal-primary focus:outline-none disabled:bg-gray-100"
        />
      </div>

      {/* External Links */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-gray-700">External Links</label>
          {!isApproved && (
            <button
              type="button"
              onClick={() => setShowLinkInput(!showLinkInput)}
              className="text-[11px] font-bold text-teal-primary hover:text-teal-hover flex items-center gap-1"
            >
              <Plus size={12} /> Add Link
            </button>
          )}
        </div>

        {showLinkInput && !isApproved && (
          <div className="flex gap-2 mb-2">
            <input
              type="url"
              value={currentLinkInput}
              onChange={(e) => setCurrentLinkInput(e.target.value)}
              placeholder="https://github.com/... or https://figma.com/..."
              className="flex-1 border border-teal-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-300"
            />
            <Button type="button" variant="primary" className="py-1 px-3 text-xs" onClick={handleAddLink}>
              Add
            </Button>
          </div>
        )}

        {links.map((link, idx) => (
          <div key={idx} className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-md px-3 py-1.5 mb-1.5 text-xs">
            <a href={link} target="_blank" rel="noopener noreferrer" className="text-teal-primary truncate hover:underline flex items-center gap-1.5">
              <ExternalLink size={12} />
              <span className="truncate">{link}</span>
            </a>
            {!isApproved && (
              <button type="button" aria-label="Remove link" onClick={() => removeLink(idx)} className="text-gray-400 hover:text-red-500">
                <Trash2 size={13} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Attachments */}
      <SubmissionAttachments
        attachments={attachments}
        onAddAttachments={(newAtts) => setAttachments((prev) => [...prev, ...newAtts])}
        onRemoveAttachment={(index) => setAttachments((prev) => prev.filter((_, i) => i !== index))}
        disabled={isApproved}
      />

      {/* Confirmation Step */}
      {isConfirming && (
        <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl">
          <h4 className="font-bold text-teal-900 text-xs mb-1">Confirm Submission</h4>
          <p className="text-xs text-teal-800 mb-3">
            Ready to submit deliverables for manager review? Your manager will receive an immediate notification.
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" className="text-xs py-1" onClick={() => setIsConfirming(false)}>
              Go Back
            </Button>
            <Button type="button" variant="primary" className="text-xs py-1 px-4" onClick={handleSubmit(executeFinalSubmit)}>
              Confirm &amp; Submit
            </Button>
          </div>
        </div>
      )}

      {!isApproved && !isConfirming && (
        <div className="pt-2 flex justify-end">
          <Button
            type="submit"
            variant="primary"
            className="text-xs py-2 px-5 shadow-sm shadow-teal-primary/20"
          >
            {isChangesRequested ? 'Resubmit Work' : 'Submit for Review'}
          </Button>
        </div>
      )}
    </form>
  );
};

export default TaskSubmissionForm;
