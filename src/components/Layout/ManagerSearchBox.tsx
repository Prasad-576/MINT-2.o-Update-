import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckSquare, ClipboardCheck, FileText, Search, User } from 'lucide-react';
import Avatar from '../Common/Avatar';
import { useDebounce } from '@hooks/useDebounce';
import { useManagerSearch, ManagerSearchItem, ManagerSearchKind } from '@hooks/useManagerSearch';

const GROUP_ICON: Record<ManagerSearchKind, typeof User> = {
  person: User,
  task: CheckSquare,
  submission: ClipboardCheck,
  document: FileText,
  meeting: Calendar,
};

const optionId = (item: ManagerSearchItem) => `mgr-search-${item.kind}-${item.id}`;

/**
 * Manager header search. Combobox pattern: arrows move, Enter opens, Escape closes,
 * Ctrl/⌘+K focuses. Selecting a result goes to its page with the item open.
 */
const ManagerSearchBox = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const debounced = useDebounce(query.trim().toLowerCase(), 200);
  const groups = useManagerSearch(debounced);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const showPanel = open && debounced.length >= 2;

  // A new query starts the keyboard cursor from the top again.
  useEffect(() => setActive(-1), [debounced]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const select = (item: ManagerSearchItem) => {
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    navigate(item.href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!showPanel || flat.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % flat.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? flat.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      select(flat[active >= 0 ? active : 0]);
    }
  };

  let index = -1;

  return (
    <div ref={boxRef} className="relative w-full min-w-0">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search team members, tasks, submissions, documents and meetings"
        aria-expanded={showPanel}
        aria-controls="manager-search-results"
        aria-autocomplete="list"
        aria-activedescendant={showPanel && active >= 0 && flat[active] ? optionId(flat[active]) : undefined}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search people, tasks, submissions, documents..."
        className="w-full min-w-0 pl-9 pr-3 sm:pr-10 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-teal-primary/20 focus:bg-white transition-all"
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:flex items-center justify-center bg-white border border-gray-200 rounded px-1.5 py-0.5 pointer-events-none">
        <span className="text-[10px] font-medium text-gray-500">⌘K</span>
      </div>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 sm:right-auto sm:w-[28rem] top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 max-h-[26rem] overflow-y-auto"
          >
            <div id="manager-search-results" role="listbox" aria-label="Search results">
              {groups.length === 0 ? (
                <p className="py-8 text-center text-xs text-gray-500" role="status">
                  No results for &ldquo;<span className="font-semibold text-gray-800">{query.trim()}</span>&rdquo;
                </p>
              ) : (
                groups.map((group) => {
                  const Icon = GROUP_ICON[group.kind];
                  return (
                    <div key={group.kind} role="group" aria-labelledby={`mgr-search-group-${group.kind}`} className="mb-2 last:mb-0">
                      <div id={`mgr-search-group-${group.kind}`} className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Icon size={12} aria-hidden="true" /> {group.label} ({group.items.length})
                      </div>
                      {group.items.map((item) => {
                        index += 1;
                        const i = index;
                        const selected = i === active;
                        return (
                          <div
                            key={item.id}
                            id={optionId(item)}
                            role="option"
                            aria-selected={selected}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => select(item)}
                            onMouseEnter={() => setActive(i)}
                            className={`px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-xs ${selected ? 'bg-teal-primary/10' : 'hover:bg-gray-50'}`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {item.initials && <Avatar initials={item.initials} size="sm" />}
                              <div className="min-w-0">
                                <p className={`font-semibold truncate ${selected ? 'text-teal-primary' : 'text-gray-900'}`}>{item.title}</p>
                                <p className="text-[10px] text-gray-500 truncate">{item.subtitle}</p>
                              </div>
                            </div>
                            {item.meta && (
                              <span className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600">{item.meta}</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManagerSearchBox;
