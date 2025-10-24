import React from 'react';
import type { User, UserPreferences } from '../types';
import { Icons } from './Icons';
import { generateAvatarUrl } from '../utils/user';

interface ProfileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  preferences: UserPreferences;
  onLogout: () => void;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ isOpen, onClose, user, preferences, onLogout }) => {
  const avatarUrl = generateAvatarUrl(user.email);

  return (
    <>
      <aside className={`profile-sidebar glass-sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="flex flex-col h-full text-gray-800 dark:text-gray-200">
          <div className="p-4 flex items-center justify-between border-b border-gray-200/50 dark:border-zinc-700/50">
            <h2 className="font-bold text-lg">Profile</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200/50 dark:hover:bg-zinc-700/50 sidebar-item-glow">
              <Icons.X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 p-6 flex flex-col items-center text-center">
            <img src={avatarUrl} alt="User Avatar" className="w-24 h-24 rounded-full mb-4 ring-2 ring-offset-2 ring-offset-transparent ring-accent/50" />
            <h3 className="text-xl font-bold">{user.username}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
            
            <div className="w-full text-left mt-8 space-y-3 text-sm">
                <div className="p-3 rounded-lg bg-gray-200/30 dark:bg-zinc-700/30">
                    <p className="font-semibold">Country</p>
                    <p className="text-gray-600 dark:text-gray-300">{preferences.country || 'Not specified'}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-200/30 dark:bg-zinc-700/30">
                    <p className="font-semibold">Age</p>
                    <p className="text-gray-600 dark:text-gray-300">{preferences.age || 'Not specified'}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-200/30 dark:bg-zinc-700/30">
                    <p className="font-semibold">Expertise</p>
                    <p className="text-gray-600 dark:text-gray-300">{preferences.expertiseLevel}</p>
                </div>
            </div>
             <p className="mt-6 text-xs text-gray-400 dark:text-gray-500">
                Your information is used to personalize your learning experience.
            </p>
          </div>
          <div className="p-4 border-t border-gray-200/50 dark:border-zinc-700/50">
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-red-500/80 hover:bg-red-600 rounded-lg transition-colors btn-glow"
            >
              <Icons.Logout className="w-4 h-4 mr-2" />
              Log Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
