
import React from 'react';

interface SuggestedPromptsProps {
  onPromptClick: (prompt: string) => void;
}

const prompts = [
  'Summarize',
  'Translate',
  'Explain this',
  'Improve Writing',
  'Brainstorm ideas',
  'Create a study guide',
];

export const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({ onPromptClick }) => {
  return (
    <div className="mb-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-2 sm:-mx-4 px-2 sm:px-4">
        {prompts.map((prompt, index) => (
          <button
            key={index}
            onClick={() => onPromptClick(prompt)}
            className="flex-shrink-0 px-3 py-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-300 bg-transparent rounded-lg border border-gray-300 dark:border-zinc-600 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
};