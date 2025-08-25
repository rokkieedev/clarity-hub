import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FeedbackItem as FeedbackItemType, FeedbackStatus } from '../types';
import FeedbackItem from './FeedbackItem';
import FeedbackItemSkeleton from './FeedbackItemSkeleton';
import { EmptyStateIcon } from './icons/EmptyStateIcon';
import { Button } from './ui/Button';

interface FeedbackListProps {
  feedbackItems: FeedbackItemType[];
  isLoading: boolean;
  onEngageChatbot: (item: FeedbackItemType) => void;
  onUpdateStatus: (id: string, status: FeedbackStatus) => void;
  onAssignTeam: (item: FeedbackItemType) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const FeedbackList: React.FC<FeedbackListProps> = ({ feedbackItems, isLoading, onEngageChatbot, onUpdateStatus, onAssignTeam }) => {
  if (isLoading && feedbackItems.length === 0) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => <FeedbackItemSkeleton key={i} />)}
      </div>
    );
  }

  if (feedbackItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-border rounded-lg min-h-[400px] bg-card/50">
        <EmptyStateIcon className="w-20 h-20 text-primary mb-6" />
        <h3 className="text-xl font-semibold text-card-foreground">Start Your Analysis</h3>
        <p className="text-muted-foreground mt-2 max-w-md">
          Enable the "Live Feed" to see real-time feedback or use "Import" to upload your own CSV file. Clarity Hub is ready when you are.
        </p>
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <AnimatePresence>
        {feedbackItems.map((item) => (
          <FeedbackItem
            key={item.id}
            item={item}
            onEngageChatbot={onEngageChatbot}
            onUpdateStatus={onUpdateStatus}
            onAssignTeam={onAssignTeam}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
};

export default FeedbackList;