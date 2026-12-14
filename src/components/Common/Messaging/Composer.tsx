import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface ComposerProps {
  recipientFirstName: string;
  /** Called with the trimmed text; Enter sends, Shift+Enter adds a line. */
  onSend: (text: string) => void;
}

const Composer: React.FC<ComposerProps> = ({ recipientFirstName, onSend }) => {
  const [inputText, setInputText] = useState('');

  const send = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInputText('');
  };

  return (
    <div className="p-3 bg-white border-t border-gray-100 flex items-end gap-2">
      <textarea
        rows={1}
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        aria-label={`Message ${recipientFirstName}`}
        placeholder={`Message ${recipientFirstName}... (Press Enter to send)`}
        className="flex-1 text-xs rounded-xl border border-gray-300 p-2.5 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary resize-none max-h-24"
      />
      <button
        type="button"
        onClick={send}
        disabled={!inputText.trim()}
        className={`p-2.5 rounded-xl transition text-white shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${
          !inputText.trim() ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-teal-primary hover:bg-teal-hover active:scale-95'
        }`}
        aria-label="Send message"
      >
        <Send size={16} />
      </button>
    </div>
  );
};

export default Composer;
