import React, { useState, useRef, useEffect } from 'react';
import { Icons } from './Icons';
import type { AppMode } from '../types';

interface InputBarProps {
  onSend: (text: string) => void;
  isLoading: boolean;
  attachedFile: File | null;
  onFileChange: (file: File | null) => void;
  appMode: AppMode;
}

const placeholderMap: Record<AppMode, string> = {
    Tutor: "Ask a question or describe the image...",
    Summarizer: "Paste text or attach a document to summarize...",
    Translator: "Enter text to translate...",
}

export const InputBar: React.FC<InputBarProps> = ({ onSend, isLoading, attachedFile, onFileChange, appMode }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; // Reset height to recalculate
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${scrollHeight}px`; // Set height to content size
    }
  }, [text]);


  const handleSendClick = () => {
    if (isLoading || (!text.trim() && !attachedFile)) return;
    onSend(text);
    setText('');
    onFileChange(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendClick();
    }
  };
  
  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        onFileChange(file);
    }
     // Reset file input value to allow re-selection of the same file
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-800 p-2 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 focus-within:ring-2 focus-within:ring-accent">
       {attachedFile && (
        <div className="px-2 pt-2 flex items-center justify-between">
          <div className="flex items-center space-x-2 bg-gray-100 dark:bg-zinc-700 p-1 rounded-md">
            <img src={URL.createObjectURL(attachedFile)} alt="Preview" className="w-10 h-10 rounded object-cover" />
            <span className="text-xs text-gray-600 dark:text-gray-300 truncate max-w-xs">{attachedFile.name}</span>
          </div>
          <button onClick={() => onFileChange(null)} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-600">
            <Icons.X className="w-4 h-4 text-gray-500 dark:text-gray-400"/>
          </button>
        </div>
      )}
        <div className="flex items-center space-x-2">
            <button
                onClick={handleFileButtonClick}
                disabled={isLoading}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-zinc-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent focus:ring-offset-white dark:focus:ring-offset-zinc-800"
                aria-label="Attach file"
            >
                <Icons.Paperclip className="w-5 h-5" />
            </button>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelected}
                className="hidden"
                accept="image/*,application/pdf,text/plain"
            />
          <div className="flex-1 flex flex-col">
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholderMap[appMode]}
              className="w-full p-2 bg-transparent focus:outline-none resize-none placeholder-gray-500 dark:placeholder-gray-400"
              rows={1}
              style={{ maxHeight: '200px' }}
              disabled={isLoading}
            />
          </div>
          <button
            onClick={handleSendClick}
            disabled={isLoading || (!text.trim() && !attachedFile)}
            className="p-2 rounded-full text-white bg-accent hover:bg-blue-600 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent focus:ring-offset-white dark:focus:ring-offset-zinc-800 transition-colors"
            aria-label="Send message"
          >
            {isLoading ? <Icons.Loader className="w-5 h-5 animate-spin"/> : <Icons.Send className="w-5 h-5" />}
          </button>
      </div>
    </div>
  );
};
