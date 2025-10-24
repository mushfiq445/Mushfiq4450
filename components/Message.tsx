
import React from 'react';
import { Icons } from './Icons';
import { ResponseCard } from './ResponseCard';
import { SummaryResponseCard } from './SummaryResponseCard';
import { TranscriptSummaryResponseCard } from './TranscriptSummaryResponseCard';
import { PolyglotTutorResponseCard } from './PolyglotTutorResponseCard';
import type { ChatMessage, ModelResponse } from '../types';

interface MessageProps {
  message: ChatMessage;
}

const UserMessage: React.FC<{ text: string; image?: string; }> = ({ text, image }) => (
  <div className="flex items-start space-x-4">
    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 dark:bg-zinc-700 flex items-center justify-center">
      <Icons.User className="w-5 h-5 text-gray-800 dark:text-gray-200" />
    </div>
    <div className="flex-1">
      <p className="font-bold">You</p>
      {image && (
        <img src={image} alt="User upload" className="mt-2 rounded-lg max-h-60" />
      )}
      <p className="whitespace-pre-wrap mt-1">{text}</p>
    </div>
  </div>
);

const ModelMessage: React.FC<{ content: string | ModelResponse }> = ({ content }) => {
    const [isCopied, setIsCopied] = React.useState(false);
    
    const getContentText = () => {
        if (typeof content === 'string') return content;
        switch (content.type) {
            case 'tutor': return content.answer;
            case 'summary': return content.tldr;
            case 'transcript_summary': return content.summary;
            case 'translation': return content.translation;
            default: return '';
        }
    };

    const handleCopy = () => {
        const textToCopy = getContentText();
        navigator.clipboard.writeText(textToCopy).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };

    const renderContent = () => {
        if (typeof content === 'string') {
            return <p className="whitespace-pre-wrap">{content}</p>;
        }
        
        switch (content.type) {
            case 'tutor':
                return <ResponseCard response={content} />;
            case 'summary':
                return <SummaryResponseCard response={content} />;
            case 'transcript_summary':
                return <TranscriptSummaryResponseCard response={content} />;
            case 'translation':
                return <PolyglotTutorResponseCard response={content} />;
            default:
                // Fallback for any unexpected content type
                return <p className="whitespace-pre-wrap">{JSON.stringify(content)}</p>;
        }
    };
    
    return (
      <div className="group">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 dark:bg-zinc-700 flex items-center justify-center">
            <Icons.ScholarS className="w-5 h-5" />
          </div>
          <div className="flex-1">
              <p className="font-bold">ScholarAI</p>
              <div className="mt-1">
                  {renderContent()}
              </div>
          </div>
        </div>
        <div className="pl-12 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={handleCopy} className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-500 dark:text-gray-400">
                {isCopied ? <Icons.Check className="w-4 h-4"/> : <Icons.Clipboard className="w-4 h-4"/>}
            </button>
            <button className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-500 dark:text-gray-400">
                <Icons.ThumbsUp className="w-4 h-4"/>
            </button>
            <button className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-500 dark:text-gray-400">
                <Icons.ThumbsDown className="w-4 h-4"/>
            </button>
        </div>
      </div>
    );
};

export const Message: React.FC<MessageProps> = ({ message }) => {
  if (message.role === 'user') {
    // Ensure content is string for user messages
    const contentText = typeof message.content === 'string' ? message.content : JSON.stringify(message.content);
    return <UserMessage text={contentText} image={message.image}/>;
  }
  return <ModelMessage content={message.content} />;
};
