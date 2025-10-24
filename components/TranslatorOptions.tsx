import React from 'react';

interface TranslatorOptionsProps {
  sourceLang: string;
  targetLang: string;
  onSourceChange: (lang: string) => void;
  onTargetChange: (lang: string) => void;
}

// A simplified list of common languages for the UI
const languages = [
  'Auto-detect', 'English', 'Spanish', 'French', 'German', 'Mandarin',
  'Japanese', 'Korean', 'Russian', 'Arabic', 'Hindi', 'Italian', 'Portuguese'
];

export const TranslatorOptions: React.FC<TranslatorOptionsProps> = ({
  sourceLang,
  targetLang,
  onSourceChange,
  onTargetChange,
}) => {
  return (
    <div className="flex justify-center items-center space-x-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg text-sm">
      <select
        value={sourceLang}
        onChange={(e) => onSourceChange(e.target.value)}
        className="bg-transparent p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
        aria-label="Source language"
      >
        {languages.map((lang) => (
          <option key={lang} value={lang === 'Auto-detect' ? 'auto' : lang}>
            {lang}
          </option>
        ))}
      </select>
      <span className="text-gray-500 dark:text-gray-400">&rarr;</span>
      <select
        value={targetLang}
        onChange={(e) => onTargetChange(e.target.value)}
        className="bg-transparent p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
        aria-label="Target language"
      >
        {languages.filter(l => l !== 'Auto-detect').map((lang) => (
          <option key={lang} value={lang}>
            {lang}
          </option>
        ))}
      </select>
    </div>
  );
};
