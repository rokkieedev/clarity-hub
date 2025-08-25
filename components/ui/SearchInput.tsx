import React from 'react';
import { SearchIcon } from '../icons/SearchIcon';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const SearchInput: React.FC<SearchInputProps> = ({ className, ...props }) => {
  return (
    <div className="relative w-full">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <SearchIcon className="w-5 h-5 text-muted-foreground" />
      </div>
      <input
        type="search"
        className={`w-full bg-secondary text-foreground rounded-md pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 border border-transparent focus:border-primary/50 transition-colors duration-200 ${className}`}
        {...props}
      />
    </div>
  );
};