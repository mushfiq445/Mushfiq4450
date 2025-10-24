import React from 'react';
import type { AppMode } from '../types';
import { Icons } from './Icons';

interface AppModeSelectorProps {
  currentMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const modes: { id: AppMode; label: string; icon: React.ReactNode }[] = [
  { id: 'Tutor', label: 'Tutor', icon: <Icons.BrainCircuit className="w-5 h-5 mr-2"/> },
  { id: 'Summarizer', label: 'Summarizer', icon: <Icons.DocumentText className="w-5 h-5 mr-2"/> },
  { id: 'Translator', label: 'Translator', icon: <Icons.Languages className="w-5 h-5 mr-2"/> },
];

export const AppModeSelector: React.FC<AppModeSelectorProps> = ({ currentMode, onModeChange }) => {
  return (
    <div className="flex justify-center items-center space-x-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => onModeChange(mode.id)}
          className={`flex items-center px-3 py-1.5 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 ${
            currentMode === mode.id
              ? 'bg-white dark:bg-zinc-700 text-accent dark:text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-zinc-700/50'
          }`}
        >
          {mode.icon}
          {mode.label}
        </button>
      ))}
    </div>
  );
};
