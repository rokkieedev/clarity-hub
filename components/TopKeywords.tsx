import React from 'react';
import { FeedbackItem, PriorityLevel } from '../types';
import { Card } from './ui/Card';
import { SparklesIcon } from './icons/SparklesIcon';

interface TopKeywordsProps {
  feedbackItems: FeedbackItem[];
}

const TopKeywords: React.FC<TopKeywordsProps> = ({ feedbackItems }) => {
  const keywordCounts = feedbackItems
    .filter(item => item.priority === PriorityLevel.Critical || item.priority === PriorityLevel.High)
    .flatMap(item => item.keywords)
    .reduce((acc, keyword) => {
      const lowerCaseKeyword = keyword.toLowerCase();
      acc[lowerCaseKeyword] = (acc[lowerCaseKeyword] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  const sortedKeywords = Object.entries(keywordCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 7); // Show top 7 keywords

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <SparklesIcon className="w-5 h-5 text-muted-foreground" />
        <h3 className="font-semibold text-foreground">Top High-Priority Keywords</h3>
      </div>
      {sortedKeywords.length > 0 ? (
        <ul className="space-y-2">
          {sortedKeywords.map(([keyword, count]) => (
            <li key={keyword} className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground capitalize">{keyword}</span>
                <span className="font-semibold text-foreground bg-secondary px-2 py-0.5 rounded-md text-xs">{count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-8">
          No high-priority keywords to display yet.
        </p>
      )}
    </Card>
  );
};

export default TopKeywords;