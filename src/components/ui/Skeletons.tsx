import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-slate-200 rounded-md ${className}`} aria-hidden="true" />
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-soft">
      <Skeleton className="h-5 w-1/3 mb-4" />
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-4 w-5/6 mb-4" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-24" />
      </div>
    </div>
  );
};

export const ChartSkeleton: React.FC = () => {
  return (
    <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-soft">
      <Skeleton className="h-5 w-1/4 mb-6" />
      <div className="h-60 flex items-end gap-2 px-2">
        <Skeleton className="h-[20%] w-full" />
        <Skeleton className="h-[45%] w-full" />
        <Skeleton className="h-[30%] w-full" />
        <Skeleton className="h-[65%] w-full" />
        <Skeleton className="h-[85%] w-full" />
        <Skeleton className="h-[50%] w-full" />
      </div>
    </div>
  );
};
export default Skeleton;
