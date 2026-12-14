import { useState, useEffect } from 'react';

export type ViewPreference = 'list' | 'board';

export const useViewPreference = (
  userId?: string
): [ViewPreference, (view: ViewPreference) => void] => {
  const key = `mint_view_pref_${userId || 'default'}`;

  const [view, setView] = useState<ViewPreference>(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === 'board' || stored === 'list') {
        return stored;
      }
      return 'list';
    } catch {
      return 'list';
    }
  });

  const updateView = (newView: ViewPreference) => {
    setView(newView);
    try {
      localStorage.setItem(key, newView);
    } catch {
      // Gracefully ignore storage failures
    }
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === 'board' || stored === 'list') {
        setView(stored);
      }
    } catch {
      // Gracefully ignore
    }
  }, [key]);

  return [view, updateView];
};

