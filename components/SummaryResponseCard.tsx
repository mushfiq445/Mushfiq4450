

import React from 'react';
import type { ScholarAISummaryResponse } from '../types';
import { Icons } from './Icons';

interface SummaryResponseCardProps {
  response: ScholarAISummaryResponse;
}

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, icon, children, defaultOpen = true }) => (
  <details className="group border-t border-gray-200 dark:border-gray-600 pt-4" open={defaultOpen}>
    <summary className="text-lg font-semibold flex items-center text-gray-800 dark:text-gray-200 mb-2 cursor-pointer list-none -ml-8 pl-8 relative">
        <span className="absolute left-0 top-0.5 transform transition-transform duration-200 group-open:rotate-90">&#9654;</span>
        {icon}
        {title}
    </summary>
    <div className="pl-8 text-gray-700 dark:text-gray-300 space-y-2 prose prose-sm dark:prose-invert max-w-none">
      {children}
    </div>
  </details>
);

export const SummaryResponseCard: React.FC<SummaryResponseCardProps> = ({ response }) => {
  return (
    <div className="bg-white dark:bg-gray-700 rounded-lg rounded-bl-none shadow-md overflow-hidden">
      <div className="p-5 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-600">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
          <Icons.DocumentText className="w-6 h-6 mr-3 text-indigo-500" />
          Document Summary
        </h2>
        <div className="mt-2 text-gray-800 dark:text-gray-200">
          <p className="font-semibold">TL;DR:</p>
          <p className="whitespace-pre-wrap italic">{response.tldr}</p>
        </div>
      </div>

      <div className="p-5 space-y-1">
        <Section title="Key Concepts" icon={<Icons.Key className="w-5 h-5 mr-3 text-cyan-500"/>}>
            <ul className="list-none pl-0 space-y-2">
                {response.keyConcepts.map((kc, index) => (
                    <li key={index} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-md">
                        <p className="font-semibold">{kc.concept}</p>
                        <p>{kc.definition}</p>
                    </li>
                ))}
            </ul>
        </Section>
        
        {response.chapterSummary && response.chapterSummary.length > 0 && (
            <Section title="Chapter Summary" icon={<Icons.ListOrdered className="w-5 h-5 mr-3 text-purple-500"/>} defaultOpen={false}>
                {response.chapterSummary.map((cs, index) => (
                    <div key={index} className="mt-2">
                        <h4 className="font-semibold">{cs.chapter}</h4>
                        <ul className="list-disc pl-5 mt-1">
                            {cs.points.map((point, i) => <li key={i}>{point}</li>)}
                        </ul>
                    </div>
                ))}
            </Section>
        )}

        {response.importantTerms && response.importantTerms.length > 0 && (
            <Section title="Important Terms" icon={<Icons.Lightbulb className="w-5 h-5 mr-3 text-yellow-500"/>} defaultOpen={false}>
                <div className="flex flex-wrap gap-2">
                    {response.importantTerms.map((term, index) => (
                        <span key={index} className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-md text-xs font-medium">{term}</span>
                    ))}
                </div>
            </Section>
        )}

        <Section title="Study Questions" icon={<Icons.Quiz className="w-5 h-5 mr-3 text-green-500"/>}>
             {response.studyQuestions.map((q, index) => (
                <div key={index} className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    <p className="font-semibold">{index + 1}. {q.question}</p>
                    <details className="mt-2 text-sm">
                        <summary className="cursor-pointer font-medium text-blue-600 dark:text-blue-400">Show Answer</summary>
                        <p className="pt-1">{q.answer}</p>
                    </details>
                </div>
             ))}
        </Section>

        <Section title="Validation Highlights" icon={<Icons.ShieldCheck className="w-5 h-5 mr-3 text-red-500"/>}>
            <p>Consider cross-checking these points with other sources:</p>
            <ul className="list-disc pl-5 space-y-1">
              {response.validationHighlights.map((vh, index) => (
                  <li key={index} className="text-sm">{vh}</li>
              ))}
            </ul>
        </Section>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-600">
        <div className="text-xs text-gray-500 dark:text-gray-400">
            <strong>Sources Used:</strong> {response.sourcesUsed.join(', ')}
        </div>
      </div>
    </div>
  );
};
