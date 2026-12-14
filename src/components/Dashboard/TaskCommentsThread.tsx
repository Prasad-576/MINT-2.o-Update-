import { useState, useRef, KeyboardEvent } from 'react';
import Avatar from '../Common/Avatar';
import Button from '../Common/Button';
import { Send, MessageSquare } from 'lucide-react';
import { TaskComment } from '../../types/task';
import { formatRelativeTime } from '@utils/date';
import { findPerson } from '@utils/people';
import { useAuth } from '@hooks/useAuth';

export interface TaskCommentsThreadProps {
  comments?: TaskComment[];
  onAddComment: (body: string) => void;
  title?: string;
}

export const TaskCommentsThread = ({
  comments = [],
  onAddComment,
  title = 'Discussion & Comments',
}: TaskCommentsThreadProps) => {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const getAuthor = (authorId: string) => {
    if (user && (user.employeeId === authorId || user.id === authorId)) {
      return {
        name: `${user.name} (You)`,
        role: user.role === 'manager' ? 'Manager' : 'Employee',
        initials: user.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase(),
        isMe: true,
      };
    }

    const person = findPerson(authorId);
    if (person) {
      return {
        name: person.name,
        role: person.role,
        initials: person.initials,
        isMe: false,
      };
    }

    return {
      name: 'Team Member',
      role: 'Contributor',
      initials: 'TM',
      isMe: false,
    };
  };

  const handleSend = () => {
    if (!commentText.trim()) return;
    onAddComment(commentText.trim());
    setCommentText('');
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {title && (
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={14} className="text-gray-500" />
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">
            {title} ({comments.length})
          </h3>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3 mb-4 max-h-[350px] overflow-y-auto pr-1">
        {comments.map((c) => {
          const author = getAuthor(c.authorId);
          return (
            <div
              key={c.id}
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${
                author.isMe
                  ? 'bg-teal-50/40 border-teal-100'
                  : 'bg-gray-50/80 border-gray-100'
              }`}
            >
              <Avatar
                initials={author.initials}
                size="sm"
                className={`shrink-0 font-bold ${
                  author.isMe
                    ? 'bg-teal-primary text-white'
                    : 'bg-indigo-100 text-indigo-700'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-gray-900 text-[12px]">{author.name}</span>
                    <span className="text-[10px] font-medium text-gray-400 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                      {author.role}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0">
                    {formatRelativeTime(c.createdAt)}
                  </span>
                </div>
                <p className="text-[12px] text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                  {c.body}
                </p>
              </div>
            </div>
          );
        })}

        {comments.length === 0 && (
          <div className="text-center py-8 text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
            <MessageSquare size={18} className="mx-auto mb-1.5 opacity-50" />
            <p className="text-xs font-medium">No comments yet. Start the conversation!</p>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="mt-auto pt-2 border-t border-gray-100">
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={2}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a comment... (Enter to send, Shift+Enter for new line)"
            className="w-full text-xs p-3 pr-12 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-primary/30 focus:border-teal-primary bg-white text-gray-800 placeholder-gray-400 resize-none transition-all shadow-2xs"
          />
          <Button
            type="button"
            onClick={handleSend}
            disabled={!commentText.trim()}
            variant="primary"
            aria-label="Send comment"
            className="absolute right-2.5 bottom-3 !p-1.5 rounded-lg disabled:opacity-40"
          >
            <Send size={13} />
          </Button>
        </div>
        <p className="text-[10px] text-gray-400 mt-1 pl-1">
          Tip: Press <kbd className="px-1 py-0.5 bg-gray-100 border rounded text-[9px]">Enter</kbd> to send, <kbd className="px-1 py-0.5 bg-gray-100 border rounded text-[9px]">Shift+Enter</kbd> for line break.
        </p>
      </div>
    </div>
  );
};

export default TaskCommentsThread;

