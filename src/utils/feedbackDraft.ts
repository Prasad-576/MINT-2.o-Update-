import { Submission } from '../types/submission';
import { Task } from '../types/task';
import { formatDate } from './date';

const firstSentence = (text: string): string => {
  const clean = text.replace(/\s+/g, ' ').trim();
  const end = clean.search(/[.!?](\s|$)/);
  const sentence = end > 0 ? clean.slice(0, end + 1) : clean;
  return sentence.length > 140 ? `${sentence.slice(0, 137)}...` : sentence;
};

/**
 * Neutral, specific review feedback built only from the submission's fields and the
 * task's subtask checklist: what went well, what to change, next step. Plain text,
 * so it can go straight into the Request changes comment.
 */
export const draftFeedback = (submission: Submission, task: Task | undefined, firstName: string): string => {
  const subtasks = task?.subtasks ?? [];
  const done = subtasks.filter((s) => s.done);
  const open = subtasks.filter((s) => !s.done);
  const onTime = task ? new Date(submission.submittedAt) <= new Date(task.dueAt) : null;
  const evidence = submission.links.length + submission.attachments.length;
  const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
  const evidenceText = [
    submission.links.length ? plural(submission.links.length, 'link') : '',
    submission.attachments.length ? plural(submission.attachments.length, 'file') : '',
  ].filter(Boolean).join(' and ');

  const well: string[] = [];
  if (submission.workCompleted.trim()) well.push(`You described the work clearly: "${firstSentence(submission.workCompleted)}"`);
  if (subtasks.length > 0 && done.length > 0) well.push(`${done.length} of ${subtasks.length} checklist items are done (${done.map((s) => s.title).join(', ')}).`);
  if (onTime) well.push('It was submitted before the deadline.');
  if (evidence > 0) well.push(`You included ${evidenceText} to check the work against.`);
  if (well.length === 0) well.push('The submission is in and ready to discuss.');

  const change: string[] = [];
  open.forEach((s) => change.push(`Finish the checklist item "${s.title}".`));
  if (submission.remainingWork?.trim()) change.push(`Complete the remaining work you listed: "${firstSentence(submission.remainingWork)}"`);
  if (submission.challengesFaced?.trim()) change.push(`Show how the challenge you raised was handled: "${firstSentence(submission.challengesFaced)}"`);
  if (evidence === 0) change.push('Attach the final files or links so the result can be checked.');
  if (onTime === false && task) change.push(`It came in after the ${formatDate(task.dueAt)} deadline; flag delays earlier next time.`);
  if (change.length === 0) change.push('Confirm the work matches the task brief and note anything you tested.');

  const next =
    open.length > 0 || submission.remainingWork?.trim()
      ? 'Update the work with the points above and resubmit, noting what changed.'
      : 'Make the changes above and resubmit; I will review it again as soon as it comes in.';

  return [
    `Hi ${firstName}, thanks for submitting "${task?.title ?? 'this task'}".`,
    '',
    'What went well:',
    ...well.map((w) => `- ${w}`),
    '',
    'What to change:',
    ...change.map((c) => `- ${c}`),
    '',
    `Next step: ${next}`,
  ].join('\n');
};
