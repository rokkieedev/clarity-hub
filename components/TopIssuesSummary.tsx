
import React, { useState, useEffect, useMemo } from 'react';
import { FeedbackItem, PriorityLevel, FeedbackStatus } from '../types';
import { summarizeTopIssues } from '../services/geminiService';
import { Card } from './ui/Card';
import { ClipboardListIcon } from './icons/ClipboardListIcon';

interface TopIssuesSummaryProps {
  feedbackItems: FeedbackItem[];
}

const TopIssuesSummary: React.FC<TopIssuesSummaryProps> = ({ feedbackItems }) => {
  const [summary, setSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const highPriorityItems = useMemo(() => {
    return feedbackItems
      .filter(item => 
        (item.priority === PriorityLevel.Critical || item.priority === PriorityLevel.High) && 
        item.status !== FeedbackStatus.Resolved
      )
      .map(item => item.text);
  }, [feedbackItems]);

  useEffect(() => {
    const generateSummary = async () => {
      if (highPriorityItems.length === 0) {
        setSummary("No critical issues detected. All systems are looking good.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const result = await summarizeTopIssues(highPriorityItems);
        setSummary(result);
      } catch (error) {
        setSummary('Could not generate summary at this time.');
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce the summary generation to avoid excessive API calls
    const handler = setTimeout(() => {
        generateSummary();
    }, 1000); // Wait 1 second after the last item change

    // Generate summary every 2 minutes as well
    const interval = setInterval(generateSummary, 120000);

    return () => {
      clearTimeout(handler);
      clearInterval(interval);
    };
  }, [highPriorityItems]);

  const renderSummary = () => {
    return summary.split('\n').map((line, index) => {
        if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
            return (
                <li key={index} className="flex items-start">
                    <span className="mr-2 mt-1 text-primary">&#8226;</span>
                    <span>{line.substring(2)}</span>
                </li>
            );
        }
        return <p key={index}>{line}</p>;
    });
  };

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <ClipboardListIcon className="w-5 h-5 text-muted-foreground" />
        <h3 className="font-semibold text-foreground">Top Issues Summary</h3>
      </div>
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-secondary rounded w-3/4"></div>
            <div className="h-4 bg-secondary rounded w-full"></div>
            <div className="h-4 bg-secondary rounded w-5/6"></div>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground space-y-2">
            <ul className="space-y-2">
                {renderSummary()}
            </ul>
        </div>
      )}
    </Card>
  );
};

export default TopIssuesSummary;
