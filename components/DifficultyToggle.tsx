import React from 'react';
import type { DifficultyLevel } from '../types';

interface DifficultyToggleProps {
  currentLevel: DifficultyLevel;
  onLevelChange: (level: DifficultyLevel) => void;
}

const levels: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const DifficultyToggle: React.FC<DifficultyToggleProps> = ({ currentLevel, onLevelChange }) => {
  return (
    <div className="flex justify-center items-center space-x-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
      <span className="text-sm font-medium text-gray-600 dark:text-gray-300 mr-2">Difficulty:</span>
      {levels.map((level) => (
        <button
          key={level}
          onClick={() => onLevelChange(level)}
          className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 ${
            currentLevel === level
              ? 'bg-blue-600 text-white shadow'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {level}
        </button>
      ))}
    </div>
  );
};
