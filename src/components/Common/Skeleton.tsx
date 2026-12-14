import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rect',
  count = 1,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'circle':
        return 'rounded-full w-10 h-10';
      case 'text':
        return 'rounded-md h-3.5 w-full';
      case 'rect':
      default:
        return 'rounded-xl h-24 w-full';
    }
  };

  const elements = Array.from({ length: count });

  return (
    <>
      {elements.map((_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={`motion-safe:animate-pulse bg-gray-200/80 ${getVariantStyles()} ${className}`}
        />
      ))}
    </>
  );
};

/** Placeholder for a whole page while it loads: heading, a row of tiles and a list. */
export const PageSkeleton = () => (
  <div role="status" aria-label="Loading page" className="space-y-6">
    <span className="sr-only">Loading…</span>
    <div className="space-y-2">
      <Skeleton variant="text" className="!h-6 !w-48" />
      <Skeleton variant="text" className="!w-72 max-w-full" />
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton count={4} className="!h-20" />
    </div>
    <div className="space-y-3">
      <Skeleton count={5} className="!h-12" />
    </div>
  </div>
);

export default Skeleton;

