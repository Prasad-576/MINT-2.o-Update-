import { REVIEW_TABS, ReviewTab } from '@hooks/useReviewFilters';

interface ReviewTabsProps {
  active: ReviewTab;
  counts: Record<ReviewTab, number>;
  onChange: (tab: ReviewTab) => void;
}

const ReviewTabs = ({ active, counts, onChange }: ReviewTabsProps) => (
  <div role="tablist" aria-label="Review status" className="flex gap-1 overflow-x-auto border-b border-gray-200 mb-4">
    {REVIEW_TABS.map(({ key, label }) => {
      const isActive = key === active;
      return (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(key)}
          className={`relative px-3 py-2 text-[12px] font-semibold whitespace-nowrap rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${
            isActive ? 'text-teal-primary' : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          {label}
          <span
            className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] ${
              isActive ? 'bg-teal-primary text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {counts[key]}
          </span>
          {isActive && <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-teal-primary" />}
        </button>
      );
    })}
  </div>
);

export default ReviewTabs;
