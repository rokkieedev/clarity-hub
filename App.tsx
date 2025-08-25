
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Papa from 'papaparse';
import { AnimatePresence } from 'framer-motion';
import { FeedbackItem, PriorityLevel, FeedbackStatus, Team, Page } from './types';
import { analyzeFeedback, getChatbotResponse, assignTeamAndSummarize } from './services/geminiService';
import { getNewFeedbackItem, resetFeedbackStream } from './services/mockFeedbackService';
import Header from './components/Header';
import FeedbackList from './components/FeedbackList';
import ChatbotModal from './components/ChatbotModal';
import DashboardStats from './components/DashboardStats';
import AlertsPanel from './components/AlertsPanel';
import EmotionDistributionChart from './components/EmotionDistributionChart';
import TopKeywords from './components/TopKeywords';
import Sidebar from './components/Sidebar';
import TopIssuesSummary from './components/TopIssuesSummary';
import ComingSoon from './components/ComingSoon';
import { TrendingUpIcon } from './components/icons/TrendingUpIcon';
import { LinkIcon } from './components/icons/LinkIcon';


type FilterType = 'status' | 'team' | 'all';
type FilterValue = FeedbackStatus | Team | 'all';

const SPIKE_THRESHOLD_COUNT = 3;
const SPIKE_THRESHOLD_MINUTES = 5;

const App: React.FC = () => {
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeChatFeedback, setActiveChatFeedback] = useState<FeedbackItem | null>(null);
  const [isChatbotLoading, setIsChatbotLoading] = useState(false);
  const [chatbotResponse, setChatbotResponse] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [activeFilter, setActiveFilter] = useState<{ type: FilterType; value: FilterValue }>({ type: 'all', value: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [processingQueue, setProcessingQueue] = useState<string[]>([]);
  const [isQueuePaused, setIsQueuePaused] = useState(false);
  const [activePage, setActivePage] = useState<Page>('dashboard');

  const highPriorityTimestamps = useRef<Date[]>([]);
  const intervalRef = useRef<number | null>(null);
  const queueTimeoutRef = useRef<number | null>(null);

  const checkForSpike = useCallback((newHighPriorityItem: FeedbackItem) => {
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - SPIKE_THRESHOLD_MINUTES * 60 * 1000);

    highPriorityTimestamps.current.push(newHighPriorityItem.createdAt);
    highPriorityTimestamps.current = highPriorityTimestamps.current.filter(ts => ts > fiveMinutesAgo);

    if (highPriorityTimestamps.current.length >= SPIKE_THRESHOLD_COUNT) {
      const newAlert: any = {
        id: `alert-${Date.now()}`,
        message: `Spike detected: ${highPriorityTimestamps.current.length} high-priority tickets in the last ${SPIKE_THRESHOLD_MINUTES} minutes.`,
        timestamp: now,
      };
      setAlerts(prev => [newAlert, ...prev].slice(0, 5));
      highPriorityTimestamps.current = [];
    }
  }, []);
  
  const processFeedbackText = useCallback(async (rawText: string) => {
      if (!rawText || typeof rawText !== 'string' || rawText.trim() === '') return null;
      
      const analysis = await analyzeFeedback(rawText);
      const newItem: FeedbackItem = {
        id: `${Date.now()}-${Math.random()}`,
        text: rawText,
        ...analysis,
        status: FeedbackStatus.Pending,
        createdAt: new Date(),
        assignedTeam: undefined,
        technicalSummary: undefined,
      };
      
      if (newItem.priority === PriorityLevel.Critical || newItem.priority === PriorityLevel.High) {
          checkForSpike(newItem);
      }
      return newItem;
  }, [checkForSpike]);

  const addItemsToQueue = (texts: string[]) => {
      setProcessingQueue(prev => [...prev, ...texts]);
  }

  // Effect to process the queue with rate limiting and error handling
  useEffect(() => {
    const processQueue = async () => {
      if (processingQueue.length === 0 || isQueuePaused) {
        return;
      }

      const textToProcess = processingQueue[0];
      try {
        const newItem = await processFeedbackText(textToProcess);
        if (newItem) {
          setFeedbackItems(prev => [newItem, ...prev]);
        }
        setProcessingQueue(prev => prev.slice(1));
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
        setError(`Analysis failed: ${errorMessage}`);
        console.error("Queue Processor Error:", err);

        if (errorMessage.includes('quota') || errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
          console.warn("Rate limit hit. Pausing queue for 60 seconds.");
          setIsQueuePaused(true);
          queueTimeoutRef.current = window.setTimeout(() => {
            console.log("Resuming queue processing.");
            setIsQueuePaused(false);
            setError(null);
          }, 60000);
        } else {
          console.warn("Non-quota error during processing. Moving item to back of queue.");
          setProcessingQueue(prev => {
            const [failed, ...rest] = prev;
            return failed ? [...rest, failed] : rest;
          });
        }
      }
    };
    
    if (processingQueue.length > 0 && !isQueuePaused) {
      queueTimeoutRef.current = window.setTimeout(processQueue, 2000);
    }

    return () => {
      if (queueTimeoutRef.current) {
        clearTimeout(queueTimeoutRef.current);
      }
    };
  }, [processingQueue, isQueuePaused, processFeedbackText]);


  const processLiveFeedback = useCallback(() => {
    const rawText = getNewFeedbackItem();
    if (rawText) {
        addItemsToQueue([rawText]);
    }
  }, []);
  

  useEffect(() => {
    if (isLive) {
      setError(null);
      processLiveFeedback(); 

      intervalRef.current = window.setInterval(() => {
        processLiveFeedback();
      }, 5000 + Math.random() * 3000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isLive, processLiveFeedback]);

  const handleClear = () => {
    setFeedbackItems([]);
    setAlerts([]);
    setProcessingQueue([]);
    setIsQueuePaused(false); 
    if (queueTimeoutRef.current) clearTimeout(queueTimeoutRef.current);
    highPriorityTimestamps.current = [];
    resetFeedbackStream();
  };

  const handleUpdateStatus = useCallback((id: string, status: FeedbackStatus) => {
    setFeedbackItems(prevItems =>
      prevItems.map(item => (item.id === id ? { ...item, status } : item))
    );
  }, []);
  
  const handleAssignTeam = useCallback(async (item: FeedbackItem) => {
    setFeedbackItems(prevItems =>
      prevItems.map(i => (i.id === item.id ? { ...i, status: FeedbackStatus.InProgress } : i))
    );

    try {
        const { team, technicalSummary } = await assignTeamAndSummarize(item.text);
        setFeedbackItems(prevItems =>
            prevItems.map(i => (i.id === item.id ? { ...i, assignedTeam: team, technicalSummary: technicalSummary } : i))
        );
    } catch (err) {
        console.error("Failed to assign team:", err);
        setFeedbackItems(prevItems =>
          prevItems.map(i => (i.id === item.id ? { ...i, status: FeedbackStatus.Pending } : i))
        );
    }
  }, []);

  const handleEngageChatbot = useCallback(async (item: FeedbackItem) => {
    setActiveChatFeedback(item);
    setIsChatbotLoading(true);
    setChatbotResponse(null);
    try {
      const response = await getChatbotResponse(item);
      setChatbotResponse(response);
    } catch (err) {
      setChatbotResponse(err instanceof Error ? `Error: ${err.message}` : 'Failed to get a response.');
    } finally {
      setIsChatbotLoading(false);
    }
  }, []);

  const handleCloseChatbot = () => {
    if (activeChatFeedback) {
        handleUpdateStatus(activeChatFeedback.id, FeedbackStatus.BotAssisted);
    }
    setActiveChatFeedback(null);
    setChatbotResponse(null);
  };
  
  const handleFileUpload = (file: File) => {
    setIsProcessingFile(true);
    setError(null);
    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
            if (!results.meta.fields || results.meta.fields.length === 0) {
                setError('CSV Error: Could not detect any columns in the file.');
                setIsProcessingFile(false);
                return;
            }

            const possibleHeaders = ['feedback', 'text', 'comment', 'review', 'message'];
            let feedbackHeader = '';

            for (const pHeader of possibleHeaders) {
                const foundHeader = results.meta.fields.find(h => h.toLowerCase() === pHeader);
                if (foundHeader) {
                    feedbackHeader = foundHeader;
                    break;
                }
            }

            if (!feedbackHeader) {
                feedbackHeader = results.meta.fields[0];
            }

            const texts = results.data
                .map((row: any) => row[feedbackHeader])
                .filter(text => typeof text === 'string' && text.trim() !== '');
            
            if (texts.length === 0) {
                setError("Could not find any feedback text in the uploaded file. Please ensure the CSV has a column with text content.");
                setIsProcessingFile(false);
                return;
            }

            addItemsToQueue(texts);
            setIsProcessingFile(false);
        },
        error: (error) => {
            setError(`CSV Parsing Error: ${error.message}`);
            setIsProcessingFile(false);
        }
    });
  };

  const sortedFeedbackItems = useMemo(() => {
    const priorityOrder: Record<PriorityLevel, number> = {
      [PriorityLevel.Critical]: 0,
      [PriorityLevel.High]: 1,
      [PriorityLevel.Medium]: 2,
      [PriorityLevel.Low]: 3,
    };
    return [...feedbackItems].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority] || b.createdAt.getTime() - a.createdAt.getTime());
  }, [feedbackItems]);

  const filteredFeedbackItems = useMemo(() => {
      let items = sortedFeedbackItems;
      if (activeFilter.type === 'status') {
          items = items.filter(item => item.status === activeFilter.value);
      } else if (activeFilter.type === 'team') {
          items = items.filter(item => item.assignedTeam === activeFilter.value);
      }

      if (searchQuery.trim() !== '') {
          const lowercasedQuery = searchQuery.toLowerCase();
          items = items.filter(item => 
              item.text.toLowerCase().includes(lowercasedQuery) ||
              item.summary.toLowerCase().includes(lowercasedQuery) ||
              item.keywords.some(k => k.toLowerCase().includes(lowercasedQuery))
          );
      }
      return items;
  }, [sortedFeedbackItems, activeFilter, searchQuery]);
  
  const handleExport = useCallback(() => {
    if (filteredFeedbackItems.length === 0) return;

    const headers = [
      'ID', 'Created At', 'Priority', 'Status', 'Category', 'Language',
      'Emotion', 'Topic', 'Escalation Risk', 'VIP', 'Requires Review',
      'Assigned Team', 'Summary', 'Full Text', 'Technical Summary', 'Keywords'
    ];

    const escapeCsvCell = (cellData: any): string => {
        if (cellData === null || cellData === undefined) {
            return '';
        }
        const stringData = String(cellData);
        if (stringData.includes(',') || stringData.includes('"') || stringData.includes('\n')) {
            const escapedString = stringData.replace(/"/g, '""');
            return `"${escapedString}"`;
        }
        return stringData;
    };

    const csvRows = [
        headers.join(','),
        ...filteredFeedbackItems.map(item => [
            escapeCsvCell(item.id),
            escapeCsvCell(item.createdAt.toISOString()),
            escapeCsvCell(item.priority),
            escapeCsvCell(item.status),
            escapeCsvCell(item.category),
            escapeCsvCell(item.languageCode),
            escapeCsvCell(item.emotion),
            escapeCsvCell(item.topic),
            escapeCsvCell(item.escalationRisk),
            escapeCsvCell(item.isVip),
            escapeCsvCell(item.humanReviewRequired),
            escapeCsvCell(item.assignedTeam),
            escapeCsvCell(item.summary),
            escapeCsvCell(item.text),
            escapeCsvCell(item.technicalSummary),
            escapeCsvCell(item.keywords.join('; ')),
        ].join(','))
    ];

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const date = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `clarity_hub_export_${date}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [filteredFeedbackItems]);


  const teams = useMemo(() => {
      const teamSet = new Set<Team>();
      feedbackItems.forEach(item => {
          if (item.assignedTeam) {
              teamSet.add(item.assignedTeam);
          }
      });
      return Array.from(teamSet).sort();
  }, [feedbackItems]);
  
  const renderContent = () => {
    switch(activePage) {
        case 'dashboard':
            return (
              <>
                <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard</h1>
                <DashboardStats items={feedbackItems} />
                <div className="grid grid-cols-1 xl:grid-cols-3 xl:gap-8">
                    <div className="xl:col-span-2">
                        <FeedbackList
                            feedbackItems={filteredFeedbackItems}
                            onEngageChatbot={handleEngageChatbot}
                            onUpdateStatus={handleUpdateStatus}
                            onAssignTeam={handleAssignTeam}
                            isLoading={isProcessingFile || processingQueue.length > 0}
                        />
                    </div>
                    <aside className="xl:col-span-1 mt-8 xl:mt-0 space-y-6">
                        <TopIssuesSummary feedbackItems={feedbackItems} />
                        <AlertsPanel alerts={alerts} />
                        <EmotionDistributionChart feedbackItems={feedbackItems} />
                        <TopKeywords feedbackItems={feedbackItems} />
                    </aside>
                </div>
              </>
            );
        case 'trends':
            return <ComingSoon title="Historical Trend Analysis" icon={TrendingUpIcon} description="Track feedback volume, sentiment, and key topics over time to measure performance and identify long-term patterns. This enterprise feature requires a backend database to store historical data." />;
        case 'integrations':
            return <ComingSoon title="Connect Your Tools" icon={LinkIcon} description="Automate your workflow by connecting Clarity Hub to Zendesk, Slack, Jira, and more. This feature requires a secure backend to manage API keys and data synchronization." />;
        default:
            return null;
    }
  };
  
  return (
    <div className="flex h-screen bg-background text-foreground font-sans">
      <Sidebar 
          isOpen={isSidebarOpen} 
          onToggle={() => setSidebarOpen(!isSidebarOpen)}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          teams={teams}
          activePage={activePage}
          onPageChange={setActivePage}
      />
      <div className="flex flex-col flex-1 min-w-0">
        <Header 
          onSidebarToggle={() => setSidebarOpen(!isSidebarOpen)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isLive={isLive} 
          onToggleLive={setIsLive} 
          onFileUpload={handleFileUpload}
          onClear={handleClear}
          isProcessingFile={isProcessingFile}
          feedbackCount={feedbackItems.length}
          onExport={handleExport}
          filteredFeedbackCount={filteredFeedbackItems.length}
          queueSize={processingQueue.length}
          isQueuePaused={isQueuePaused}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            {renderContent()}
        </main>
      </div>
      <AnimatePresence>
        {activeChatFeedback && (
          <ChatbotModal
            key="chatbot-modal"
            item={activeChatFeedback}
            response={chatbotResponse}
            isLoading={isChatbotLoading}
            onClose={handleCloseChatbot}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
