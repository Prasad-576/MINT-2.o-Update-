import { useRef, useState, ChangeEvent } from 'react';
import { SubmissionAttachment } from '../../types/submission';
import {
  Image as ImageIcon,
  Video,
  FileText,
  Trash2,
  File,
} from 'lucide-react';

export interface SubmissionAttachmentsProps {
  attachments: SubmissionAttachment[];
  onAddAttachments: (newAtts: SubmissionAttachment[]) => void;
  onRemoveAttachment: (index: number) => void;
  disabled?: boolean;
}

export const SubmissionAttachments = ({
  attachments,
  onAddAttachments,
  onRemoveAttachment,
  disabled = false,
}: SubmissionAttachmentsProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [acceptType, setAcceptType] = useState<string>('*/*');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileList = Array.from(e.target.files);
      const newAttachments: SubmissionAttachment[] = fileList.map((file) => ({
        name: file.name,
        type: file.type.startsWith('image/')
          ? 'image'
          : file.type.startsWith('video/')
            ? 'video'
            : file.type === 'application/pdf'
              ? 'pdf'
              : 'doc',
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      }));
      onAddAttachments(newAttachments);
    }
  };

  const handleUploadClick = (type: 'image' | 'video' | 'pdf') => {
    if (disabled) return;
    if (type === 'image') setAcceptType('image/*');
    else if (type === 'video') setAcceptType('video/*');
    else if (type === 'pdf') setAcceptType('application/pdf');
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 0);
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 mb-2">Upload Attachments</label>
      <input
        type="file"
        ref={fileInputRef}
        multiple
        accept={acceptType}
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="grid grid-cols-3 gap-2 mb-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleUploadClick('image')}
          className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          <ImageIcon size={16} className="text-gray-500 mb-1" />
          <span className="text-[11px] font-medium text-gray-700">Image</span>
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleUploadClick('video')}
          className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          <Video size={16} className="text-gray-500 mb-1" />
          <span className="text-[11px] font-medium text-gray-700">Video</span>
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleUploadClick('pdf')}
          className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          <FileText size={16} className="text-gray-500 mb-1" />
          <span className="text-[11px] font-medium text-gray-700">PDF</span>
        </button>
      </div>

      {attachments.length > 0 && (
        <div className="space-y-1.5 mb-3">
          {attachments.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 bg-gray-50 border border-gray-100 rounded-md text-xs"
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <File size={13} className="text-teal-primary shrink-0" />
                <span className="truncate text-gray-800">{file.name}</span>
                <span className="text-[10px] text-gray-400">({file.size})</span>
              </div>
              {!disabled && (
                <button
                  type="button"
                  aria-label="Remove attachment"
                  onClick={() => onRemoveAttachment(idx)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubmissionAttachments;

