import React from 'react';

const SkeletonLoader = () => {
  return (
    <div className="mt-12 animate-pulse">
      {/* Summary Card Skeleton */}
      <div className="bg-bg-card p-6 rounded-card border border-border mb-6">
        <div className="flex items-center mb-4">
          <div className="w-9 h-9 bg-bg-main rounded-lg mr-3"></div>
          <div className="h-5 w-40 bg-bg-main rounded"></div>
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-bg-main rounded w-full"></div>
          <div className="h-4 bg-bg-main rounded w-5/6"></div>
          <div className="h-4 bg-bg-main rounded w-4/6"></div>
        </div>
      </div>

      {/* Entities and Sentiment Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Entities Skeleton */}
        <div className="md:col-span-2 bg-bg-card p-6 rounded-card border border-border">
          <div className="flex items-center mb-6 border-b border-border pb-4">
            <div className="w-9 h-9 bg-bg-main rounded-lg mr-3"></div>
            <div className="h-5 w-48 bg-bg-main rounded"></div>
          </div>
          <div className="space-y-4">
            <div>
              <div className="h-3 w-20 bg-bg-main rounded mb-2"></div>
              <div className="flex gap-2">
                <div className="h-8 w-24 bg-bg-main rounded-lg"></div>
                <div className="h-8 w-32 bg-bg-main rounded-lg"></div>
                <div className="h-8 w-20 bg-bg-main rounded-lg"></div>
              </div>
            </div>
            <div>
              <div className="h-3 w-28 bg-bg-main rounded mb-2"></div>
              <div className="flex gap-2">
                <div className="h-8 w-28 bg-bg-main rounded-lg"></div>
                <div className="h-8 w-36 bg-bg-main rounded-lg"></div>
              </div>
            </div>
            <div>
              <div className="h-3 w-16 bg-bg-main rounded mb-2"></div>
              <div className="flex gap-2">
                <div className="h-8 w-20 bg-bg-main rounded-lg"></div>
                <div className="h-8 w-24 bg-bg-main rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Sentiment Skeleton */}
        <div className="md:col-span-1 bg-bg-card p-6 rounded-card border border-border">
          <div className="flex items-center mb-6">
            <div className="w-9 h-9 bg-bg-main rounded-lg mr-3"></div>
            <div className="h-5 w-24 bg-bg-main rounded"></div>
          </div>
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-32 h-32 rounded-full bg-bg-main border-4 mb-4"></div>
            <div className="h-3 w-20 bg-bg-main rounded mb-2"></div>
            <div className="h-8 w-16 bg-bg-main rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonLoader;
