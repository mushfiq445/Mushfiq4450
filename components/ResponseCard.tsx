
import React from 'react';
import type { ScholarAIResponse } from '../types';
import { Icons } from './Icons';

interface ResponseCardProps {
  response: ScholarAIResponse;
}

export const ResponseCard: React.FC<ResponseCardProps> = ({ response }) => {
  return (
    <div>
      <div className="pb-2">
        <p className="whitespace-pre-wrap text-zinc-800 dark:text-gray-200">
          {response.answer}
        </p>

        {response.explanation && (
            <details className="mt-4 text-sm border-t border-gray-200 dark:border-zinc-600 pt-3">
                <summary className="cursor-pointer font-medium text-blue-700 dark:text-blue-400">
                    Show Explanation
                </summary>
                <div className="mt-2 prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                    {response.explanation}
                </div>
            </details>
        )}
        
        {response.sources && response.sources.length > 0 && (
             <div className="mt-4 text-sm border-t border-gray-200 dark:border-zinc-600 pt-3">
                <h4 className="font-semibold text-zinc-700 dark:text-gray-300 mb-2">Sources:</h4>
                <ul className="space-y-2">
                    {response.sources.map((source, index) => (
                        <li key={index} className="flex items-start">
                            <span className="mr-2 text-gray-500">{index + 1}.</span>
                            <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-700 dark:text-blue-400 hover:underline break-all">
                                {source.title || source.uri}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        )}
      </div>
      <div className="pt-2">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          <span className="font-semibold">Confidence Score:</span> {response.confidence}%
        </p>
      </div>
    </div>
  );
};