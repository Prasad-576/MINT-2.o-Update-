import { motion } from 'framer-motion';
import { CheckSquare, User, Calendar } from 'lucide-react';
import Avatar from '../Common/Avatar';
import { Task } from '../../types/task';
import { Meeting } from '../../types/meeting';
import { Employee } from '../../data/mockData';

export type SearchItem =
  | { type: 'task'; id: string; data: Task }
  | { type: 'teammate'; id: string; data: Employee }
  | { type: 'meeting'; id: string; data: Meeting };

interface SearchResultsDropdownProps {
  tasks: Task[];
  teammates: Employee[];
  meetings: Meeting[];
  selectedIndex: number;
  onSelect: (item: SearchItem) => void;
  query: string;
}

const SearchResultsDropdown = ({
  tasks,
  teammates,
  meetings,
  selectedIndex,
  onSelect,
  query,
}: SearchResultsDropdownProps) => {
  const hasResults = tasks.length > 0 || teammates.length > 0 || meetings.length > 0;

  // Compute absolute indices across grouped items for keyboard navigation
  let currentIndex = -1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15 }}
      className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 max-h-96 overflow-y-auto"
    >
      {!hasResults ? (
        <div className="py-8 text-center text-xs text-gray-500">
          No results found for &ldquo;<span className="font-semibold text-gray-800">{query}</span>&rdquo;
        </div>
      ) : (
        <div className="space-y-3">
          {/* Tasks Group */}
          {tasks.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare size={12} /> Tasks ({tasks.length})
              </div>
              <div>
                {tasks.map((task) => {
                  currentIndex += 1;
                  const itemIndex = currentIndex;
                  const isSelected = selectedIndex === itemIndex;

                  return (
                    <div
                      key={task.id}
                      onClick={() => onSelect({ type: 'task', id: task.id, data: task })}
                      className={`px-3 py-2 flex items-center justify-between cursor-pointer text-xs transition-colors ${
                        isSelected ? 'bg-teal-primary/10 text-teal-primary' : 'hover:bg-gray-50 text-gray-800'
                      }`}
                    >
                      <div>
                        <p className="font-semibold">{task.title}</p>
                        <p className="text-[10px] text-gray-400">{task.project} · {task.department}</p>
                      </div>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        {task.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Teammates Group */}
          {teammates.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <User size={12} /> Teammates ({teammates.length})
              </div>
              <div>
                {teammates.map((emp) => {
                  currentIndex += 1;
                  const itemIndex = currentIndex;
                  const isSelected = selectedIndex === itemIndex;

                  return (
                    <div
                      key={emp.id}
                      onClick={() => onSelect({ type: 'teammate', id: emp.id, data: emp })}
                      className={`px-3 py-2 flex items-center gap-2.5 cursor-pointer text-xs transition-colors ${
                        isSelected ? 'bg-teal-primary/10 text-teal-primary' : 'hover:bg-gray-50 text-gray-800'
                      }`}
                    >
                      <Avatar initials={emp.avatarInitials} size="sm" />
                      <div>
                        <p className="font-semibold text-gray-900">{emp.name}</p>
                        <p className="text-[10px] text-gray-400">{emp.role}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Meetings Group */}
          {meetings.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar size={12} /> Meetings ({meetings.length})
              </div>
              <div>
                {meetings.map((m) => {
                  currentIndex += 1;
                  const itemIndex = currentIndex;
                  const isSelected = selectedIndex === itemIndex;

                  return (
                    <div
                      key={m.id}
                      onClick={() => onSelect({ type: 'meeting', id: m.id, data: m })}
                      className={`px-3 py-2 flex items-center justify-between cursor-pointer text-xs transition-colors ${
                        isSelected ? 'bg-teal-primary/10 text-teal-primary' : 'hover:bg-gray-50 text-gray-800'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-gray-900">{m.title}</p>
                        <p className="text-[10px] text-gray-400">{m.people}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default SearchResultsDropdown;
