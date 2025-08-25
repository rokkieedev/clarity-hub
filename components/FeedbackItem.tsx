
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FeedbackItem as FeedbackItemType, PriorityLevel, FeedbackStatus, Team, Emotion } from '../types';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { BotIcon } from './icons/BotIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { Spinner } from './ui/Spinner';
import { StarIcon } from './icons/StarIcon';
import { AlertTriangleIcon } from './icons/AlertTriangleIcon';

interface FeedbackItemProps {
  item: FeedbackItemType;
  onEngageChatbot: (item: FeedbackItemType) => void;
  onUpdateStatus: (id: string, status: FeedbackStatus) => void;
  onAssignTeam: (item: FeedbackItemType) => void;
}

const priorityConfig = {
  [PriorityLevel.Critical]: { icon: '🔥', textColor: 'text-critical', bgColor: 'bg-red-500/10', borderColor: 'border-critical' },
  [PriorityLevel.High]: { icon: '🔶', textColor: 'text-high', bgColor: 'bg-orange-500/10', borderColor: 'border-high' },
  [PriorityLevel.Medium]: { icon: '🟡', textColor: 'text-medium', bgColor: 'bg-yellow-500/10', borderColor: 'border-medium' },
  [PriorityLevel.Low]: { icon: '🔷', textColor: 'text-low', bgColor: 'bg-blue-500/10', borderColor: 'border-low' },
};

const emotionConfig = {
  [Emotion.Anger]: { icon: '😡', textColor: 'text-red-400', bgColor: 'bg-red-500/10' },
  [Emotion.Urgency]: { icon: '🚨', textColor: 'text-orange-400', bgColor: 'bg-orange-500/10' },
  [Emotion.Confusion]: { icon: '❓', textColor: 'text-yellow-400', bgColor: 'bg-yellow-500/10' },
  [Emotion.Positive]: { icon: '😊', textColor: 'text-green-400', bgColor: 'bg-green-500/10' },
  [Emotion.Neutral]: { icon: '💬', textColor: 'text-slate-400', bgColor: 'bg-slate-500/10' },
};

const statusConfig = {
    [FeedbackStatus.Pending]: { textColor: 'text-slate-500 dark:text-slate-400', bgColor: 'bg-slate-500/10' },
    [FeedbackStatus.InProgress]: { textColor: 'text-in-progress', bgColor: 'bg-purple-500/10' },
    [FeedbackStatus.BotAssisted]: { textColor: 'text-bot-assisted', bgColor: 'bg-teal-500/10' },
    [FeedbackStatus.Resolved]: { textColor: 'text-resolved', bgColor: 'bg-green-500/10' },
};

const teamConfig: Record<Team, string> = {
    [Team.Development]: 'bg-indigo-500/20 text-indigo-400',
    [Team.UIUX]: 'bg-pink-500/20 text-pink-400',
    [Team.Billing]: 'bg-green-500/20 text-green-400',
    [Team.API]: 'bg-sky-500/20 text-sky-400',
    [Team.General]: 'bg-slate-500/20 text-slate-400',
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, x: -50 },
};

const FeedbackItem: React.FC<FeedbackItemProps> = ({ item, onEngageChatbot, onUpdateStatus, onAssignTeam }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const pConfig = priorityConfig[item.priority];
  const eConfig = emotionConfig[item.emotion] || emotionConfig[Emotion.Neutral];
  const stsConfig = statusConfig[item.status];

  const handleAssignClick = async () => {
      setIsAssigning(true);
      await onAssignTeam(item);
      setIsAssigning(false);
  };

  const timeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 5) return "just now";
    let interval = seconds / 60;
    if (interval < 60) return `${Math.floor(interval)}m ago`;
    interval = seconds / 3600;
    if (interval < 24) return `${Math.floor(interval)}h ago`;
    interval = seconds / 86400;
    return `${Math.floor(interval)}d ago`;
  }

  const isResolved = item.status === FeedbackStatus.Resolved;

  return (
    <motion.div
      variants={itemVariants}
      layout
    >
        <Card className={`border-l-4 ${pConfig.borderColor} transition-all duration-300 ${isResolved ? 'opacity-60 hover:opacity-100' : 'hover:shadow-xl hover:border-primary'}`}>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3">
                <Badge className={`${pConfig.textColor} ${pConfig.bgColor}`}>{pConfig.icon} {item.priority}</Badge>
                <Badge className={`${eConfig.textColor} ${eConfig.bgColor}`}>{eConfig.icon} {item.emotion}</Badge>
                <Badge className="bg-primary/10 text-primary/80">{item.topic}</Badge>
                {item.isVip && <Badge className="bg-yellow-400/20 text-yellow-300"><StarIcon className="w-3 h-3 mr-1 inline"/> VIP</Badge>}
                {item.escalationRisk && <Badge className="bg-red-500/20 text-red-400"><AlertTriangleIcon className="w-3 h-3 mr-1 inline"/> Escalation Risk</Badge>}
                {item.humanReviewRequired && <Badge className="bg-purple-500/20 text-purple-400">Requires Review</Badge>}
              </div>
              <p className="text-lg font-semibold text-foreground mb-2 break-words">{item.summary}</p>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4 break-words">{item.text}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={`${stsConfig.textColor} ${stsConfig.bgColor}`}>{item.status}</Badge>
                {item.assignedTeam && <Badge className={`${teamConfig[item.assignedTeam]}`}>{item.assignedTeam}</Badge>}
                <Badge className="bg-gray-500/20 text-gray-400 uppercase">{item.languageCode}</Badge>
                {item.keywords.map((keyword) => (
                  <Badge key={keyword} className="bg-secondary text-secondary-foreground text-xs">
                    {keyword}
                  </Badge>
                ))}
                 <span className="text-xs text-muted-foreground ml-auto">{timeAgo(item.createdAt)}</span>
              </div>
            </div>
            <div className="sm:ml-4 flex-shrink-0 mt-4 sm:mt-0 flex flex-col items-stretch sm:items-end gap-2 w-full sm:w-auto">
               {!isResolved && (
                  <>
                    <div className="flex gap-2 w-full">
                      {item.status === FeedbackStatus.Pending && (
                         <Button variant="secondary" size="sm" onClick={handleAssignClick} className="flex-1 sm:flex-grow-0" disabled={isAssigning}>
                            {isAssigning ? <Spinner className="w-4 h-4 mr-2" /> : <SparklesIcon className="w-4 h-4 mr-2" />}
                            {isAssigning ? 'Assigning...' : 'Acknowledge'}
                         </Button>
                      )}
                       <Button variant="secondary" size="sm" onClick={() => onUpdateStatus(item.id, FeedbackStatus.Resolved)} className="flex-1 sm:flex-grow-0 bg-green-500/10 hover:bg-green-500/20 text-green-400">
                          <CheckCircleIcon className="w-4 h-4 mr-2" />
                          Resolve
                       </Button>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => onEngageChatbot(item)} className="w-full">
                        <BotIcon className="w-4 h-4 mr-2" />
                        Suggest Response
                    </Button>
                  </>
               )}
            </div>
          </div>
          {item.technicalSummary && (
              <div className="mt-4">
                  <button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center text-sm text-muted-foreground hover:text-foreground">
                      <span>AI Technical Summary</span>
                      <ChevronDownIcon className={`w-4 h-4 ml-1 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  {isExpanded && (
                      <div className="mt-2 p-3 bg-secondary rounded-md text-sm text-secondary-foreground border border-border">
                          {item.technicalSummary}
                      </div>
                  )}
              </div>
          )}
        </Card>
    </motion.div>
  );
};

export default FeedbackItem;
