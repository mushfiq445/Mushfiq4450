
import React from 'react';
import type { PolyglotTutorResponse } from '../types';
import { Icons } from './Icons';

interface PolyglotTutorResponseCardProps {
  response: PolyglotTutorResponse;
}

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
    <h3 className="text-lg font-semibold flex items-center text-gray-800 dark:text-gray-200 mb-2">
      {icon}
      {title}
    </h3>
    <div className="pl-8 text-gray-700 dark:text-gray-300 space-y-2 prose prose-sm dark:prose-invert max-w-none">
      {children}
    </div>
  </div>
);

export const PolyglotTutorResponseCard: React.FC<PolyglotTutorResponseCardProps> = ({ response }) => {
  return (
    <div className="bg-white dark:bg-gray-700 rounded-lg rounded-bl-none shadow-md overflow-hidden">
      <div className="p-5 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-600">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
          <Icons.Languages className="w-6 h-6 mr-3 text-teal-500" />
          Translation & Explanation
        </h2>
        <div className="mt-2 text-gray-800 dark:text-gray-200">
          <blockquote className="p-3 my-1 border-l-4 border-teal-500 bg-teal-50 dark:bg-gray-900/50">
            <p className="font-sans text-base whitespace-pre-wrap">{response.translation}</p>
          </blockquote>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <Section title="Explanation" icon={<Icons.Lightbulb className="w-5 h-5 mr-3 text-yellow-500"/>}>
            <p className="whitespace-pre-wrap">{response.explanation}</p>
        </Section>
        
        {response.alternatives && response.alternatives.length > 0 && (
            <Section title="Alternative Translations" icon={<Icons.ListOrdered className="w-5 h-5 mr-3 text-indigo-500"/>}>
                <ul className="list-none pl-0 space-y-2">
                    {response.alternatives.map((alt, index) => (
                        <li key={index} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-md">
                            <p className="font-semibold font-mono">{alt.term}</p>
                            <p className="text-xs">{alt.recommendation}</p>
                        </li>
                    ))}
                </ul>
            </Section>
        )}
      </div>
    </div>
  );
};