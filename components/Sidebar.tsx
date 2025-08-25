
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FeedbackStatus, Team, Page } from '../types';
import { ClockIcon } from './icons/ClockIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { UsersIcon } from './icons/UsersIcon';
import { TagIcon } from './icons/TagIcon';
import { ListIcon } from './icons/ListIcon';
import { LogoIcon } from './icons/LogoIcon';
import { HomeIcon } from './icons/HomeIcon';
import { TrendingUpIcon } from './icons/TrendingUpIcon';
import { LinkIcon } from './icons/LinkIcon';

type FilterType = 'status' | 'team' | 'all';
type FilterValue = FeedbackStatus | Team | 'all';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  activeFilter: { type: FilterType, value: FilterValue };
  onFilterChange: (filter: { type: FilterType, value: FilterValue }) => void;
  teams: Team[];
  activePage: Page;
  onPageChange: (page: Page) => void;
}

const NavItem: React.FC<{
    onClick: () => void;
    isActive: boolean;
    children: React.ReactNode;
}> = ({ onClick, isActive, children }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center text-sm font-medium px-3 py-2 rounded-md transition-colors ${
            isActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
    >
        {children}
    </button>
);

const SidebarContent: React.FC<Omit<SidebarProps, 'isOpen' | 'onToggle'>> = ({ activeFilter, onFilterChange, teams, activePage, onPageChange }) => (
    <>
        <div className="flex items-center h-16 border-b border-border px-4 flex-shrink-0">
             <div className="flex items-center space-x-3">
                <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                    <LogoIcon className="w-6 h-6" />
                </div>
                <h1 className="text-xl font-bold text-foreground">
                    Clarity Hub
                </h1>
            </div>
        </div>
      
        <nav className="flex-1 p-4 space-y-2">
            <h3 className="px-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2">
                Main
            </h3>
             <NavItem onClick={() => onPageChange('dashboard')} isActive={activePage === 'dashboard'}>
                <HomeIcon className="w-5 h-5 mr-3" />
                <span>Dashboard</span>
            </NavItem>
             <NavItem onClick={() => onPageChange('trends')} isActive={activePage === 'trends'}>
                <TrendingUpIcon className="w-5 h-5 mr-3" />
                <span>Trends</span>
            </NavItem>
             <NavItem onClick={() => onPageChange('integrations')} isActive={activePage === 'integrations'}>
                <LinkIcon className="w-5 h-5 mr-3" />
                <span>Integrations</span>
            </NavItem>
            
            <div className="pt-4">
                 <h3 className="px-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2">
                    Filters
                </h3>
                <NavItem onClick={() => onFilterChange({ type: 'all', value: 'all' })} isActive={activeFilter.type === 'all'}>
                    <ListIcon className="w-5 h-5 mr-3" />
                    <span>All Feedback</span>
                </NavItem>
                <NavItem onClick={() => onFilterChange({ type: 'status', value: FeedbackStatus.Pending })} isActive={activeFilter.value === FeedbackStatus.Pending}>
                    <ClockIcon className="w-5 h-5 mr-3" />
                    <span>Pending</span>
                </NavItem>
                 <NavItem onClick={() => onFilterChange({ type: 'status', value: FeedbackStatus.InProgress })} isActive={activeFilter.value === FeedbackStatus.InProgress}>
                    <UsersIcon className="w-5 h-5 mr-3" />
                    <span>In Progress</span>
                </NavItem>
                <NavItem onClick={() => onFilterChange({ type: 'status', value: FeedbackStatus.Resolved })} isActive={activeFilter.value === FeedbackStatus.Resolved}>
                    <CheckCircleIcon className="w-5 h-5 mr-3" />
                    <span>Resolved</span>
                </NavItem>

                {teams.length > 0 && (
                    <div className="pt-4">
                        <h3 className="px-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                            Teams
                        </h3>
                        <div className="mt-2 space-y-1">
                            {teams.map(team => (
                                 <NavItem key={team} onClick={() => onFilterChange({ type: 'team', value: team })} isActive={activeFilter.value === team}>
                                    <TagIcon className="w-5 h-5 mr-3" />
                                    <span>{team}</span>
                                </NavItem>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    </>
);

const Sidebar: React.FC<SidebarProps> = (props) => {
  const { isOpen, onToggle } = props;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="bg-card/60 backdrop-blur-lg border-r border-border flex-col w-64 hidden lg:flex">
          <SidebarContent {...props} />
      </aside>

      {/* Mobile Off-canvas Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={onToggle}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 left-0 h-full bg-card/80 backdrop-blur-lg border-r border-border flex flex-col w-64 z-50 lg:hidden"
            >
              <SidebarContent {...props} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
