import React from 'react';
import { Card } from './ui/Card';

const FeedbackItemSkeleton: React.FC = () => {
  return (
    <Card className="p-5 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <div className="h-5 w-24 bg-secondary rounded-md"></div>
            <div className="h-5 w-20 bg-secondary rounded-md"></div>
            <div className="h-5 w-28 bg-secondary rounded-md"></div>
          </div>
          <div className="h-6 bg-secondary rounded w-3/4 mb-3"></div>
          <div className="h-4 bg-secondary rounded w-full mb-1"></div>
          <div className="h-4 bg-secondary rounded w-5/6 mb-4"></div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="h-4 w-16 bg-secondary rounded-md"></div>
            <div className="h-4 w-12 bg-secondary rounded-md"></div>
            <div className="h-4 w-14 bg-secondary rounded-md"></div>
          </div>
        </div>
        <div className="sm:ml-4 flex-shrink-0 mt-4 sm:mt-0 flex flex-col items-stretch sm:items-end gap-2 w-full sm:w-auto">
          <div className="flex gap-2 w-full">
            <div className="h-9 w-32 bg-secondary rounded-md"></div>
            <div className="h-9 w-24 bg-secondary rounded-md"></div>
          </div>
          <div className="h-9 w-full sm:w-48 bg-secondary rounded-md"></div>
        </div>
      </div>
    </Card>
  );
};

export default FeedbackItemSkeleton;
