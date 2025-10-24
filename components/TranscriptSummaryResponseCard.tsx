
import React from 'react';
import type { ScholarAITranscriptSummaryResponse } from '../types';
import { Icons } from './Icons';

interface TranscriptSummaryResponseCardProps {
  response: ScholarAITranscriptSummaryResponse;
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

export const TranscriptSummaryResponseCard: React.FC<TranscriptSummaryResponseCardProps> = ({ response }) => {
  return (
    <div className="bg-white dark:bg-gray-700 rounded-lg rounded-bl-none shadow-md overflow-hidden">
      <div className="p-5 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-600">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
          <Icons.DocumentText className="w-6 h-6 mr-3 text-purple-500" />
          Transcript Summary
        </h2>
        <div className="mt-2 text-gray-800 dark:text-gray-200">
          <p className="whitespace-pre-wrap">{response.summary}</p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <Section title="Timeline of Key Ideas" icon={<Icons.Clock className="w-5 h-5 mr-3 text-blue-500"/>}>
            <ul className="list-none pl-0 space-y-2">
                {response.timeline.map((item, index) => (
                    <li key={index} className="flex items-start">
                        <span className="font-mono text-sm bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 px-2 py-0.5 rounded-md mr-3">{item.timestamp}</span>
                        <span>{item.idea}</span>
                    </li>
                ))}
            </ul>
        </Section>
        
        <Section title="Suggested Study Questions" icon={<Icons.HelpCircle className="w-5 h-5 mr-3 text-green-500"/>}>
            <ul className="list-disc pl-5 space-y-1">
              {response.studyQuestions.map((question, index) => (
                  <li key={index}>{question}</li>
              ))}
            </ul>
        </Section>
      </div>
    </div>
  );
};
