import { PenLine } from 'lucide-react';
import { Submission, SubmissionVersion } from '../../../types/submission';
import { formatDate, formatTime } from '@utils/date';

type TextFields = Pick<SubmissionVersion, 'workCompleted' | 'challengesFaced' | 'remainingWork' | 'additionalNotes' | 'links'>;

const FIELDS: { key: keyof TextFields; label: string }[] = [
  { key: 'workCompleted', label: 'Work Completed' },
  { key: 'challengesFaced', label: 'Challenges Faced' },
  { key: 'remainingWork', label: 'Remaining Work' },
  { key: 'additionalNotes', label: 'Additional Notes' },
  { key: 'links', label: 'Links' },
];

const asText = (v: TextFields, key: keyof TextFields): string => {
  const value = v[key];
  if (Array.isArray(value)) return value.join('\n');
  return value?.trim() ?? '';
};

const Cell = ({ text, changed }: { text: string; changed: boolean }) => (
  <p
    className={`text-[12px] leading-relaxed whitespace-pre-wrap break-words p-2.5 rounded-lg border min-h-[44px] ${
      changed ? 'bg-amber-50/60 border-amber-200 text-gray-800' : 'bg-gray-50 border-gray-100 text-gray-600'
    }`}
  >
    {text || <span className="italic text-gray-400">Empty</span>}
  </p>
);

/** Side-by-side "Previous version | Current version" for a resubmission. */
const VersionCompare = ({ submission }: { submission: Submission }) => {
  const previous = submission.previousVersions[submission.previousVersions.length - 1];
  if (!previous) return null;
  const changedCount = FIELDS.filter((f) => asText(previous, f.key) !== asText(submission, f.key)).length;

  return (
    <section aria-label="Version comparison" className="mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h5 className="text-[10px] font-bold text-gray-900 uppercase tracking-wide">
          Resubmission {submission.previousVersions.length + 1}: compare versions
        </h5>
        <span className="text-[11px] text-gray-500">
          {changedCount} {changedCount === 1 ? 'field' : 'fields'} changed
        </span>
      </div>
      <div className="hidden md:grid grid-cols-[120px_1fr_1fr] gap-2 mb-1 text-[10px] font-bold text-gray-500 uppercase tracking-wide">
        <span />
        <span>Previous version · {formatDate(previous.submittedAt)} {formatTime(previous.submittedAt)}</span>
        <span>Current version · {formatDate(submission.submittedAt)} {formatTime(submission.submittedAt)}</span>
      </div>
      <div className="space-y-2">
        {FIELDS.map(({ key, label }) => {
          const before = asText(previous, key);
          const after = asText(submission, key);
          const changed = before !== after;
          return (
            <div key={key} className="grid grid-cols-1 md:grid-cols-[120px_1fr_1fr] gap-2 items-start">
              <div className="text-[11px] font-semibold text-gray-700 pt-2">
                {label}
                {changed && (
                  <span className="mt-1 flex w-fit items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                    <PenLine size={10} aria-hidden="true" /> Changed
                  </span>
                )}
              </div>
              <div>
                <span className="md:hidden text-[10px] font-bold text-gray-400 uppercase">Previous</span>
                <Cell text={before} changed={false} />
              </div>
              <div>
                <span className="md:hidden text-[10px] font-bold text-gray-400 uppercase">Current</span>
                <Cell text={after} changed={changed} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default VersionCompare;
