import React from 'react';
import { Alert } from '../types';
import { Card } from './ui/Card';
import { BellIcon } from './icons/BellIcon';

interface AlertsPanelProps {
  alerts: Alert[];
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts }) => {
    const timeAgo = (date: Date): string => {
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        if (seconds < 5) return "just now";
        if (seconds < 60) return `${seconds}s ago`;
        return `${Math.floor(seconds / 60)}m ago`;
    }

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <BellIcon className="w-5 h-5 text-muted-foreground" />
        <h3 className="font-semibold text-foreground">Real-time Alerts</h3>
      </div>
      <div className="space-y-3">
        {alerts.length > 0 ? (
          alerts.map(alert => (
            <div key={alert.id} className="bg-yellow-500/10 border-l-4 border-yellow-500 p-3 rounded">
              <div className="flex justify-between items-start">
                  <p className="text-sm text-yellow-300">{alert.message}</p>
                  <span className="text-xs text-yellow-400 flex-shrink-0 ml-2">{timeAgo(alert.timestamp)}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No new alerts. All systems normal.</p>
        )}
      </div>
    </Card>
  );
};

export default AlertsPanel;