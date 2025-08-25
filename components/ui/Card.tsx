import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className, ...props }) => {
  return (
    <div
      className={`bg-card/80 dark:bg-card/60 backdrop-blur-md text-card-foreground rounded-lg shadow-sm p-5 border border-border ${className || ''}`}
      {...props}
    >
      {children}
    </div>
  );
};