

import React, { useState, useEffect } from 'react';
import type { UserPreferences } from '../types';
import { Icons } from './Icons';

interface UserPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (preferences: UserPreferences) => void;
  currentPreferences: UserPreferences;
}

const expertiseLevels: UserPreferences['expertiseLevel'][] = ['High School', 'Undergraduate', 'College', 'Graduate', 'Professional'];
const learningStyles: UserPreferences['learningStyle'][] = ['Analogies', 'Code Examples', 'Formal Definitions', 'Step-by-step'];

export const UserPreferencesModal: React.FC<UserPreferencesModalProps> = ({ isOpen, onClose, onSave, currentPreferences }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(currentPreferences);

  useEffect(() => {
    setPrefs(currentPreferences);
  }, [currentPreferences, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(prefs);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'age') {
        const numValue = parseInt(value, 10);
        setPrefs(prev => ({ ...prev, age: isNaN(numValue) ? undefined : numValue }));
    } else {
        setPrefs(prev => ({ ...prev, [name]: value }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl w-full max-w-lg p-6 m-4" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center border-b pb-3 dark:border-zinc-700">
          <h2 className="text-xl font-bold flex items-center"><Icons.Cog className="w-6 h-6 mr-2"/> User Preferences</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700">
            <Icons.X className="w-5 h-5"/>
          </button>
        </div>
        <div className="mt-4 space-y-4 overflow-y-auto max-h-[60vh] pr-2">
          <div>
            <label htmlFor="fieldOfStudy" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Field of Study</label>
            <input
              type="text"
              name="fieldOfStudy"
              id="fieldOfStudy"
              value={prefs.fieldOfStudy}
              onChange={handleChange}
              placeholder="e.g., Computer Science"
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-zinc-700 border border-gray-300 dark:border-zinc-600 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="expertiseLevel" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Expertise Level</label>
            <select
              name="expertiseLevel"
              id="expertiseLevel"
              value={prefs.expertiseLevel}
              onChange={handleChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-zinc-700 border border-gray-300 dark:border-zinc-600 focus:outline-none focus:ring-accent focus:border-accent sm:text-sm rounded-md"
            >
              {expertiseLevels.map(level => <option key={level} value={level}>{level}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="learningStyle" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Preferred Learning Style</label>
            <select
              name="learningStyle"
              id="learningStyle"
              value={prefs.learningStyle}
              onChange={handleChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-zinc-700 border border-gray-300 dark:border-zinc-600 focus:outline-none focus:ring-accent focus:border-accent sm:text-sm rounded-md"
            >
              {learningStyles.map(style => <option key={style} value={style}>{style}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="responseLanguage" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Default Response Language</label>
            <input
              type="text"
              name="responseLanguage"
              id="responseLanguage"
              value={prefs.responseLanguage}
              onChange={handleChange}
              placeholder="e.g., English"
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-zinc-700 border border-gray-300 dark:border-zinc-600 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Country for Educational Context</label>
            <input
              type="text"
              name="country"
              id="country"
              value={prefs.country}
              onChange={handleChange}
              placeholder="e.g., United States"
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-zinc-700 border border-gray-300 dark:border-zinc-600 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">AI will prioritize sources from this country's education system.</p>
          </div>
          <div>
            <label htmlFor="age" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Age</label>
            <input
              type="number"
              name="age"
              id="age"
              value={prefs.age || ''}
              onChange={handleChange}
              placeholder="e.g., 25"
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-zinc-700 border border-gray-300 dark:border-zinc-600 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent sm:text-sm"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end space-x-3 border-t pt-4 dark:border-zinc-700">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-zinc-700 rounded-md hover:bg-gray-200 dark:hover:bg-zinc-600">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-accent rounded-md hover:bg-blue-600">Save Preferences</button>
        </div>
      </div>
    </div>
  );
};