
import React from 'react';
import { Card } from './ui/Card';

interface ComingSoonProps {
  title: string;
  description: string;
  icon: React.ElementType;
}

const ComingSoon: React.FC<ComingSoonProps> = ({ title, description, icon: Icon }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 min-h-[calc(100vh-12rem)]">
        <Card className="max-w-2xl w-full">
            <div className="flex flex-col items-center justify-center p-8">
                <div className="p-4 bg-primary/10 rounded-full mb-6">
                    <Icon className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-3">{title}</h2>
                <p className="text-muted-foreground mb-6">
                    {description}
                </p>
                <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    Coming Soon
                </span>
            </div>
        </Card>
    </div>
  );
};

export default ComingSoon;
