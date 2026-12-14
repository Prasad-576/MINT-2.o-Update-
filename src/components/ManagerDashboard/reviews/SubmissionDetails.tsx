import AttachmentCard from '@components/Common/AttachmentCard';
import VersionCompare from './VersionCompare';
import { Submission } from '../../../types/submission';

type AttachmentKind = 'image' | 'pdf' | 'doc' | 'link' | 'figma';
const KNOWN_KINDS: AttachmentKind[] = ['image', 'pdf', 'doc', 'link', 'figma'];

/** Text fields (or the version comparison for resubmissions), links and attachments. */
const SubmissionDetails = ({ submission }: { submission: Submission }) => {
  const isResubmission = submission.previousVersions.length > 0;
  const detailFields = [
    { label: 'Work Completed', val: submission.workCompleted },
    { label: 'Challenges Faced', val: submission.challengesFaced || 'None reported.' },
    { label: 'Remaining Work', val: submission.remainingWork || 'None.' },
    { label: 'Additional Notes', val: submission.additionalNotes || 'None.' },
  ];

  return (
    <>
      {isResubmission ? (
        <VersionCompare submission={submission} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          {detailFields.map((field) => (
            <div key={field.label}>
              <h5 className="text-[10px] font-bold text-gray-900 mb-1.5 uppercase tracking-wide">{field.label}</h5>
              <p className="text-[12px] text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100 min-h-[50px] whitespace-pre-wrap">
                {field.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {submission.links.length > 0 && (
        <div className="mb-4">
          <h5 className="text-[10px] font-bold text-gray-900 mb-1.5 uppercase tracking-wide">External Links</h5>
          <div className="flex flex-wrap gap-2">
            {submission.links.map((link) => (
              <a
                key={link}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-teal-primary hover:underline bg-teal-primary/5 px-2.5 py-1 rounded-md border border-teal-primary/10 break-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      )}

      {submission.attachments.length > 0 && (
        <div className="mb-4">
          <h5 className="text-[10px] font-bold text-gray-900 mb-2 uppercase tracking-wide">
            Attachments ({submission.attachments.length})
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {submission.attachments.map((att, idx) => (
              <AttachmentCard
                key={`${att.name}-${idx}`}
                attachment={{
                  name: att.name,
                  type: KNOWN_KINDS.includes(att.type as AttachmentKind) ? (att.type as AttachmentKind) : 'doc',
                  sizeOrDomain: att.size,
                }}
              />
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5">Sample data: only file names and sizes are stored, not the files.</p>
        </div>
      )}
    </>
  );
};

export default SubmissionDetails;
