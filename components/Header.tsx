
import React, { useRef } from 'react';
import { ToggleSwitch } from './ui/ToggleSwitch';
import ThemeToggle from './ThemeToggle';
import { Button } from './ui/Button';
import { UploadIcon } from './icons/UploadIcon';
import { MenuIcon } from './icons/MenuIcon';
import { XIcon } from './icons/XIcon';
import { FileDownIcon } from './icons/FileDownIcon';
import { Spinner } from './ui/Spinner';
import { AlertTriangleIcon } from './icons/AlertTriangleIcon';
import { LogoIcon } from './icons/LogoIcon';
import { SearchInput } from './ui/SearchInput';

interface HeaderProps {
  onSidebarToggle: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isLive: boolean;
  onToggleLive: (isLive: boolean) => void;
  onFileUpload: (file: File) => void;
  onClear: () => void;
  isProcessingFile: boolean;
  feedbackCount: number;
  onExport: () => void;
  filteredFeedbackCount: number;
  queueSize: number;
  isQueuePaused: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
    onSidebarToggle,
    searchQuery,
    onSearchChange,
    isLive, 
    onToggleLive, 
    onFileUpload,
    onClear,
    isProcessingFile,
    feedbackCount,
    onExport,
    filteredFeedbackCount,
    queueSize,
    isQueuePaused
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
      event.target.value = '';
    }
  };

  return (
    <header className="bg-card/80 backdrop-blur-sm shadow-sm sticky top-0 z-40 border-b border-border h-16 flex-shrink-0">
      <div className="container mx-auto px-4 md:px-6 h-full flex justify-between items-center gap-4">
        <div className="flex items-center space-x-3">
          <button onClick={onSidebarToggle} className="p-2 -ml-2 text-muted-foreground hover:text-foreground lg:hidden">
             <MenuIcon className="w-6 h-6" />
          </button>
          <div className="hidden sm:flex items-center space-x-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <LogoIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-foreground hidden lg:block">
                Clarity Hub
            </h1>
          </div>
        </div>
        
        <div className="flex-1 max-w-xl">
           <SearchInput value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search feedback..." />
        </div>
        
        <div className="flex items-center space-x-2 sm:space-x-4">
          {isQueuePaused && (
            <div className="hidden md:flex items-center space-x-2 text-sm font-medium text-yellow-400 animate-pulse">
                <AlertTriangleIcon className="w-4 h-4" />
                <span>Rate limit hit. Paused.</span>
            </div>
          )}
          {queueSize > 0 && !isQueuePaused && (
              <div className="hidden md:flex items-center space-x-2 text-sm font-medium text-muted-foreground">
                  <Spinner className="w-4 h-4" />
                  <span>Queue: {queueSize}</span>
              </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".csv, text/csv"
            onChange={handleFileChange}
          />
          <div className="hidden sm:flex items-center gap-2">
            <Button onClick={handleImportClick} variant="secondary" size="sm" disabled={isProcessingFile || isQueuePaused}>
              <FileDownIcon className="w-4 h-4 mr-2" />
              {isProcessingFile ? 'Parsing...' : 'Import'}
            </Button>

            <Button onClick={onExport} variant="secondary" size="sm" disabled={filteredFeedbackCount === 0}>
               <UploadIcon className="w-4 h-4 mr-2" />
               Export
            </Button>
            
             <Button onClick={onClear} variant="secondary" size="sm" disabled={feedbackCount === 0 && queueSize === 0}>
               <XIcon className="w-4 h-4 mr-2" />
               Clear
            </Button>
          </div>
          

          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-muted-foreground hidden sm:block">
              Live
            </span>
            <ToggleSwitch checked={isLive} onChange={onToggleLive} disabled={isQueuePaused} />
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;