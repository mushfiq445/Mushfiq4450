
import React from 'react';
import type { SummarizationMode } from '../types';

interface SummarizationOptionsProps {
  currentMode: SummarizationMode;
  onModeChange: (mode: SummarizationMode) => void;
}

const modes: SummarizationMode[] = ['TL;DR', 'Short', 'Detailed', 'Chapter wise'];

export const SummarizationOptions: React.FC<SummarizationOptionsProps> = ({ currentMode, onModeChange }) => {
  return (
    <div className="flex justify-center items-center space-x-1 sm:space-x-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
      <span className="text-sm font-medium text-gray-600 dark:text-gray-300 mr-2 hidden sm:inline">Summary:</span>
      {modes.map((mode) => (
        <button
          key={mode}
          onClick={() => onModeChange(mode)}
          className={`px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 ${
            currentMode === mode
              ? 'bg-indigo-600 text-white shadow'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {mode}
        </button>
      ))}
    </div>
  );
};
