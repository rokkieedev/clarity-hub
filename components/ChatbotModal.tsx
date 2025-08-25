import React from 'react';
import { motion } from 'framer-motion';
import { FeedbackItem } from '../types';
import { Spinner } from './ui/Spinner';
import { BotIcon } from './icons/BotIcon';
import { Button } from './ui/Button';

interface ChatbotModalProps {
  item: FeedbackItem;
  response: string | null;
  isLoading: boolean;
  onClose: () => void;
}

const ChatbotModal: React.FC<ChatbotModalProps> = ({ item, response, isLoading, onClose }) => {
  return (
    <motion.div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="w-full max-w-2xl bg-card/80 dark:bg-card/60 backdrop-blur-lg rounded-xl shadow-2xl flex flex-col border border-border"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-bold text-foreground">AI Response Assistant</h2>
          <p className="text-sm text-muted-foreground mt-1">Suggested response based on feedback context.</p>
        </div>
        
        <div className="p-6 space-y-6 flex-1 max-h-[70vh] overflow-y-auto">
          {/* Customer's message */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-secondary-foreground flex-shrink-0">
              C
            </div>
            <div className="bg-card p-4 rounded-lg rounded-bl-none shadow-sm border border-border">
              <p className="text-sm text-foreground">{item.text}</p>
            </div>
          </div>

          {/* Bot's response */}
          <div className="flex items-start gap-3 justify-start">
             <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
              <BotIcon className="w-5 h-5" />
            </div>
            <div className="bg-blue-600 p-4 rounded-lg rounded-br-none shadow text-white">
              {isLoading && (
                <div className="flex items-center space-x-2">
                  <Spinner className="w-5 h-5 text-white" />
                  <span className="text-sm">Generating suggestion...</span>
                </div>
              )}
              {response && <p className="text-sm whitespace-pre-wrap">{response}</p>}
            </div>
          </div>
        </div>

        <div className="p-4 bg-card/50 text-right rounded-b-xl border-t border-border">
          <Button onClick={onClose} variant="secondary">
            Close
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ChatbotModal;