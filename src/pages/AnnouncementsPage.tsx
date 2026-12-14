import React, { useState, useMemo } from 'react';
import PageTransition from '@components/Common/PageTransition';
import { useVisibleAnnouncements } from '@hooks/useAnnouncements';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { Search, Megaphone } from 'lucide-react';
import { AnnouncementItem } from '@components/Dashboard/Announcements/AnnouncementItem';

export const AnnouncementsPage: React.FC = () => {
  useDocumentTitle('Company Announcements');
  // Only posts addressed to this person and not expired (team posts are targeted).
  const visible = useVisibleAnnouncements();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'General', 'Policy', 'Engineering', 'Event', 'Security'];

  const filteredAnnouncements = useMemo(() => {
    let list = [...visible];

    // Pinned first, then date
    list.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    if (selectedCategory !== 'All') {
      list = list.filter((a) => a.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q) ||
          a.authorName.toLowerCase().includes(q) ||
          a.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [visible, selectedCategory, searchQuery]);

  return (
    <PageTransition>
      <div className="space-y-6 pb-12 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Company Announcements</h1>
          <p className="text-sm text-gray-500 mt-1">
            Stay informed with organization updates, team notices, and company broadcasts.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-teal-primary text-white shadow-xs'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search announcements..."
              className="w-full text-xs rounded-xl border border-gray-300 pl-8 pr-3 py-2 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary focus:border-teal-primary bg-white"
            />
          </div>
        </div>

        {/* Announcements List */}
        {filteredAnnouncements.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200/80 p-12 text-center text-gray-500">
            <Megaphone size={32} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm font-semibold">No announcements found</p>
            <p className="text-xs text-gray-400 mt-1">
              Try choosing another category or clearing your search.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAnnouncements.map((ann) => (
              <AnnouncementItem key={ann.id} announcement={ann} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
};

export default AnnouncementsPage;
