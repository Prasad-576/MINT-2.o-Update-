import React, { useEffect } from 'react';
import { X, Mail, Phone, Building2, MessageSquare } from 'lucide-react';
import Avatar from '@components/Common/Avatar';
import { TeammateInfo } from './TeammateCard';

interface TeammateDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  teammate: TeammateInfo | null;
  onMessage: (teammateId: string) => void;
}

export const TeammateDetailModal: React.FC<TeammateDetailModalProps> = ({
  isOpen,
  onClose,
  teammate,
  onMessage,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = 'unset';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen || !teammate) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Profile of ${teammate.name}`}
        className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100 relative animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
          aria-label="Close profile modal"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center pb-4 border-b border-gray-100">
          <div className="relative mb-3">
            <Avatar
              src={teammate.avatar}
              initials={teammate.avatarInitials}
              size="lg"
              className="w-16 h-16 text-lg"
            />
            <span
              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                teammate.status === 'Online'
                  ? 'bg-emerald-500'
                  : teammate.status === 'Away'
                  ? 'bg-amber-500'
                  : 'bg-gray-400'
              }`}
            />
          </div>

          <h3 className="text-lg font-bold text-gray-900">{teammate.name}</h3>
          <p className="text-xs font-semibold text-teal-primary mt-0.5">{teammate.role}</p>

          <span className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-700">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                teammate.status === 'Online'
                  ? 'bg-emerald-500'
                  : teammate.status === 'Away'
                  ? 'bg-amber-500'
                  : 'bg-gray-400'
              }`}
            />
            {teammate.status}
          </span>
        </div>

        {/* Details List */}
        <div className="py-4 space-y-2.5 text-xs text-gray-600 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Building2 size={15} className="text-teal-primary shrink-0" />
            <span>Department: <strong className="text-gray-900">{teammate.department}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <Mail size={15} className="text-teal-primary shrink-0" />
            <span>Email: <strong className="text-gray-900">{teammate.email}</strong></span>
          </div>

          {teammate.phone && (
            <div className="flex items-center gap-2">
              <Phone size={15} className="text-teal-primary shrink-0" />
              <span>Phone: <strong className="text-gray-900">{teammate.phone}</strong></span>
            </div>
          )}
        </div>

        {/* Bio */}
        {teammate.bio && (
          <div className="py-3 text-xs">
            <h4 className="font-semibold text-gray-900 mb-1">About</h4>
            <p className="text-gray-600 leading-relaxed">{teammate.bio}</p>
          </div>
        )}

        {/* Skills */}
        {teammate.skills && teammate.skills.length > 0 && (
          <div className="py-2 text-xs">
            <h4 className="font-semibold text-gray-900 mb-2">Skills & Expertise</h4>
            <div className="flex flex-wrap gap-1.5">
              {teammate.skills.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium text-[11px]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Modal Action Buttons */}
        <div className="pt-4 mt-2 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 px-3 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => onMessage(teammate.id)}
            className="flex-1 py-2 px-3 rounded-lg bg-teal-primary text-white text-xs font-bold hover:bg-teal-hover transition flex items-center justify-center gap-1.5 shadow-xs"
          >
            <MessageSquare size={14} />
            Message
          </button>
        </div>
      </div>
    </div>
  );
};

