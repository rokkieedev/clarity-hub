import React from 'react';
import { FeedbackItem, FeedbackStatus, PriorityLevel, FeedbackCategory } from '../types';
import { Card } from './ui/Card';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { ListIcon } from './icons/ListIcon';
import { AlertTriangleIcon } from './icons/AlertTriangleIcon';
import { ClockIcon } from './icons/ClockIcon';
import { UserCheckIcon } from './icons/UserCheckIcon';

interface DashboardStatsProps {
  items: FeedbackItem[];
}

const StatCard: React.FC<{ title: string; value: number | string; className?: string; children?: React.ReactNode }> = ({ title, value, className, children }) => (
  <Card className={`text-left p-4 ${className || ''}`}>
    <div className="flex items-center justify-between mb-1">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      {children}
    </div>
    <p className="text-2xl font-bold text-foreground">{value}</p>
  </Card>
);

const DashboardStats: React.FC<DashboardStatsProps> = ({ items }) => {
  const total = items.length;
  const pending = items.filter(item => item.status === FeedbackStatus.Pending).length;
  const critical = items.filter(item => item.priority === PriorityLevel.Critical && item.status !== FeedbackStatus.Resolved).length;
  const requiresReview = items.filter(item => item.humanReviewRequired && item.status !== FeedbackStatus.Resolved).length;


  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
      <StatCard title="Total Feedback" value={total}>
        <ListIcon className="w-5 h-5 text-muted-foreground" />
      </StatCard>
      <StatCard title="Pending" value={pending}>
        <ClockIcon className="w-5 h-5 text-muted-foreground" />
      </StatCard>
      <StatCard title="Active Critical" value={critical} className={critical > 0 ? 'bg-red-500/10 border-red-500/20' : ''}>
        <AlertTriangleIcon className={`w-5 h-5 ${critical > 0 ? 'text-critical' : 'text-muted-foreground'}`} />
      </StatCard>
      <StatCard title="Requires Review" value={requiresReview} className={requiresReview > 0 ? 'bg-purple-500/10 border-purple-500/20' : ''}>
          <UserCheckIcon className={`w-5 h-5 ${requiresReview > 0 ? 'text-in-progress' : 'text-muted-foreground'}`} />
      </StatCard>
    </div>
  );
};

export default DashboardStats;
