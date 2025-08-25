
export enum PriorityLevel {
  Critical = 'Critical',
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export enum FeedbackStatus {
  Pending = 'Pending',
  InProgress = 'In Progress',
  BotAssisted = 'Bot Assisted',
  Resolved = 'Resolved',
}

export enum FeedbackCategory {
    Issue = 'Issue',
    Suggestion = 'Suggestion',
    Question = 'Question',
    PositiveFeedback = 'Positive Feedback'
}

export enum Team {
    Development = 'Development',
    UIUX = 'UI/UX',
    Billing = 'Billing',
    API = 'API/Infra',
    General = 'General'
}

export enum Emotion {
    Anger = 'Anger',
    Urgency = 'Urgency',
    Confusion = 'Confusion',
    Positive = 'Positive',
    Neutral = 'Neutral'
}

export type Page = 'dashboard' | 'trends' | 'integrations';

export interface SentimentAnalysisResult {
  emotion: Emotion;
  priority: PriorityLevel;
  summary: string;
  category: FeedbackCategory;
  keywords: string[];
  topic: string; 
  isVip: boolean;
  escalationRisk: boolean;
  humanReviewRequired: boolean;
  languageCode: string;
}

export interface FeedbackItem extends SentimentAnalysisResult {
  id: string;
  text: string;
  status: FeedbackStatus;
  createdAt: Date;
  assignedTeam?: Team;
  technicalSummary?: string;
}

export interface Alert {
    id: string;
    message: string;
    timestamp: Date;
}
