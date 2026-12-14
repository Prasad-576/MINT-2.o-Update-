import { useState, useMemo, useEffect } from 'react';
import { useDebounce } from './useDebounce';
import { Task } from '../types/task';
import { Meeting } from '../types/meeting';
import { Employee } from '../data/mockData';
import { SearchItem } from '../components/Layout/SearchResultsDropdown';

interface UseHeaderSearchProps {
  tasks: Task[];
  teammates: Employee[];
  meetings: Meeting[];
  onOpenTask: (task: Task) => void;
  onOpenTeammate: (employee: Employee) => void;
  onNavigateMeeting: (meeting: Meeting) => void;
}

export function useHeaderSearch({
  tasks,
  teammates,
  meetings,
  onOpenTask,
  onOpenTeammate,
  onNavigateMeeting,
}: UseHeaderSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(-1);
  const debouncedQuery = useDebounce(searchQuery.toLowerCase().trim(), 250);

  const searchResults = useMemo(() => {
    if (debouncedQuery.length < 2) {
      return { tasks: [], teammates: [], meetings: [] };
    }

    const matchedTasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(debouncedQuery) ||
        t.project.toLowerCase().includes(debouncedQuery)
    );

    const matchedTeammates = teammates.filter(
      (e) =>
        e.name.toLowerCase().includes(debouncedQuery) ||
        e.role.toLowerCase().includes(debouncedQuery)
    );

    const matchedMeetings = meetings.filter(
      (m) =>
        m.title.toLowerCase().includes(debouncedQuery) ||
        m.people.toLowerCase().includes(debouncedQuery)
    );

    return {
      tasks: matchedTasks.slice(0, 5),
      teammates: matchedTeammates.slice(0, 4),
      meetings: matchedMeetings.slice(0, 3),
    };
  }, [debouncedQuery, tasks, teammates, meetings]);

  const flatSearchResults: SearchItem[] = useMemo(() => {
    const list: SearchItem[] = [];
    searchResults.tasks.forEach((t) => list.push({ type: 'task', id: t.id, data: t }));
    searchResults.teammates.forEach((e) => list.push({ type: 'teammate', id: e.id, data: e }));
    searchResults.meetings.forEach((m) => list.push({ type: 'meeting', id: m.id, data: m }));
    return list;
  }, [searchResults]);

  useEffect(() => {
    setSelectedSearchIndex(-1);
    setIsSearchOpen(debouncedQuery.length >= 2);
  }, [debouncedQuery]);

  const handleSearchResultSelect = (item: SearchItem) => {
    setIsSearchOpen(false);
    setSearchQuery('');

    if (item.type === 'task') {
      onOpenTask(item.data);
    } else if (item.type === 'teammate') {
      onOpenTeammate(item.data);
    } else if (item.type === 'meeting') {
      onNavigateMeeting(item.data);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!isSearchOpen || flatSearchResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSearchIndex((prev) => (prev + 1) % flatSearchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSearchIndex((prev) => (prev - 1 + flatSearchResults.length) % flatSearchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = selectedSearchIndex >= 0 ? flatSearchResults[selectedSearchIndex] : flatSearchResults[0];
      if (target) handleSearchResultSelect(target);
    }
  };

  return {
    searchQuery,
    setSearchQuery,
    debouncedQuery,
    isSearchOpen,
    setIsSearchOpen,
    selectedSearchIndex,
    searchResults,
    handleSearchKeyDown,
    handleSearchResultSelect,
  };
}
