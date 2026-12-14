import { Fragment, useEffect, useRef, useState } from 'react';
import { Send, Bot, Sparkles, X, MessageCircle, Trash2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import Card from '../Card';
import { AssistantAction, AssistantReply } from '@services/assistantService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  actions?: AssistantAction[];
  timestamp: string;
}

interface AssistantChatProps {
  /** localStorage key for this user's history. */
  storageKey: string;
  greeting: string;
  chips: string[];
  placeholder: string;
  subtitle: string;
  onAsk: (text: string) => Promise<AssistantReply>;
  /** Runs an action that has a route or a payload. Return true to close the window. */
  onAction: (action: AssistantAction) => boolean;
}

/** "**bold**" in assistant replies, nothing else; text is never parsed as HTML. */
const RichText = ({ text }: { text: string }) => (
  <p className="whitespace-pre-line">
    {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>
    )}
  </p>
);

const loadHistory = (key: string): ChatMessage[] | null => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
};

/**
 * Floating assistant button and chat window, shared by the employee and manager widgets.
 * Each widget supplies its own questions (onAsk), chips and action handling.
 */
const AssistantChat = ({ storageKey, greeting, chips, placeholder, subtitle, onAsk, onAction }: AssistantChatProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const reduceMotion = useReducedMotion();
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const initial = (): ChatMessage[] => [{ id: 'msg-init', sender: 'bot', text: greeting, timestamp: new Date().toISOString() }];
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadHistory(storageKey) ?? initial());

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      // Storage full or unavailable: history simply is not kept.
    }
  }, [messages, storageKey]);

  useEffect(() => {
    if (isOpen) endRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages, isTyping, isOpen, reduceMotion]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    toggleRef.current?.focus();
  };

  const send = async (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed || isTyping) return;
    setMessages((prev) => [...prev, { id: `usr-${Date.now()}`, sender: 'user', text: trimmed, timestamp: new Date().toISOString() }]);
    setInput('');
    setIsTyping(true);
    try {
      const reply = await onAsk(trimmed);
      setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, sender: 'bot', text: reply.text, actions: reply.actions, timestamp: new Date().toISOString() }]);
    } catch {
      setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, sender: 'bot', text: 'Sorry, I could not answer that just now. Please try again.', timestamp: new Date().toISOString() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const runAction = (action: AssistantAction) => {
    if (!action.to && !action.feedback) {
      send(action.label);
      return;
    }
    if (onAction(action)) setIsOpen(false);
  };

  const iconBtn =
    'text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary';

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 15, scale: 0.96 }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 26 }}
            className="origin-bottom-right"
            role="dialog"
            aria-label="MINT Assistant"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                close();
              }
            }}
          >
            <Card className="p-0 overflow-hidden flex flex-col h-[min(480px,calc(100vh-120px))] w-[calc(100vw-2rem)] max-w-[380px] shadow-2xl border border-gray-200/80 bg-white rounded-2xl">
              <div className="p-3.5 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-primary flex items-center justify-center text-white" aria-hidden="true">
                    <Bot size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-xs flex items-center gap-1">
                      MINT Assistant <Sparkles size={13} className="text-teal-primary" aria-hidden="true" />
                    </h3>
                    <p className="text-[10px] text-emerald-700 font-medium">{subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => setMessages(initial())} className={iconBtn} title="Clear chat history" aria-label="Clear chat history">
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={close} className={iconBtn} aria-label="Close assistant">
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-2.5 text-xs" aria-live="polite" aria-relevant="additions">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`max-w-[88%] p-3 rounded-2xl leading-relaxed break-words ${
                      msg.sender === 'user'
                        ? 'bg-teal-primary text-white self-end rounded-br-xs'
                        : 'bg-gray-50 border border-gray-200/70 text-gray-800 self-start rounded-bl-xs'
                    }`}
                  >
                    <RichText text={msg.text} />
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-gray-200/60 flex flex-wrap gap-1.5">
                        {msg.actions.map((act, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => runAction(act)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white border border-teal-primary/30 text-teal-primary hover:bg-teal-50 transition text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
                          >
                            <span>{act.label}</span>
                            <ArrowRight size={10} aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div role="status" className="bg-gray-50 border border-gray-200/70 text-gray-500 self-start p-2.5 rounded-2xl rounded-bl-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-primary motion-safe:animate-bounce" aria-hidden="true" />
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-primary motion-safe:animate-bounce [animation-delay:100ms]" aria-hidden="true" />
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-primary motion-safe:animate-bounce [animation-delay:200ms]" aria-hidden="true" />
                    <span className="text-[11px] ml-1">Thinking...</span>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <div className="px-3 py-1.5 bg-gray-50/80 border-t border-gray-100 overflow-x-auto flex gap-1.5 no-scrollbar" aria-label="Suggested questions">
                {chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => send(chip)}
                    disabled={isTyping}
                    className="shrink-0 px-2 py-1 rounded-full text-[10px] font-medium bg-white border border-gray-200 text-gray-700 hover:border-teal-primary hover:text-teal-primary transition disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <form
                className="p-2.5 border-t border-gray-100 flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={placeholder}
                  aria-label="Ask the assistant"
                  className="flex-1 min-w-0 text-xs rounded-xl border border-gray-200 px-3 py-2 text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-teal-primary"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition text-white shrink-0 bg-teal-primary hover:bg-teal-hover disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-1"
                  aria-label="Send question"
                >
                  <Send size={14} aria-hidden="true" />
                </button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={toggleRef}
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="w-12 h-12 rounded-full bg-teal-primary text-white shadow-lg hover:bg-teal-hover transition motion-safe:hover:scale-105 flex items-center justify-center relative focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2"
        aria-label={isOpen ? 'Close MINT Assistant' : 'Open MINT Assistant'}
      >
        {isOpen ? <X size={20} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
        {!isOpen && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white motion-safe:animate-pulse" aria-hidden="true" />}
      </button>
    </div>
  );
};

export default AssistantChat;
