
import React, { useState, useRef, useEffect } from 'react';
import type { Conversation, User, UserPreferences } from '../types';
import { Icons } from './Icons';
import { generateAvatarUrl } from '../utils/user';

interface SidebarProps {
  user: User;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onOpenPreferences: () => void;
  onOpenLibrary: () => void;
  onToggleProfileSidebar: () => void;
}

const SidebarItem: React.FC<{icon: React.ReactNode, label: string, onClick?: () => void, href?: string}> = ({icon, label, onClick, href}) => {
    const commonClasses = "w-full flex items-center text-left px-3 py-2 text-sm text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200/50 dark:hover:bg-zinc-700/50 transition-all duration-200 sidebar-item-glow";
    
    const content = (
        <>
            {icon}
            {label}
        </>
    );

    if (href) {
        return <a href={href} className={commonClasses}>{content}</a>;
    }

    return <button onClick={onClick} className={commonClasses}>{content}</button>
}

const ConversationItem: React.FC<{
    convo: Conversation;
    isActive: boolean;
    onSelect: () => void;
    onRename: (newTitle: string) => void;
    onDelete: () => void;
    isSearchResult?: boolean;
}> = ({ convo, isActive, onSelect, onRename, onDelete, isSearchResult }) => {
    const [isRenaming, setIsRenaming] = useState(false);
    const [title, setTitle] = useState(convo.title);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isRenaming && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isRenaming]);

    // Handle clicking outside the menu to close it
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [menuRef]);


    const handleRenameSubmit = () => {
        if (title.trim()) {
            onRename(title.trim());
        } else {
            setTitle(convo.title); // Reset if empty
        }
        setIsRenaming(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleRenameSubmit();
        } else if (e.key === 'Escape') {
            setTitle(convo.title);
            setIsRenaming(false);
        }
    };

    return (
        <div
            className={`group flex items-center justify-between rounded-lg cursor-pointer relative transition-colors duration-200 sidebar-item-glow ${
                isActive ? 'bg-gray-200/80 dark:bg-zinc-700/80' : 'hover:bg-gray-200/50 dark:hover:bg-zinc-700/50'
            } ${isSearchResult ? 'search-result-flicker' : ''}`}
        >
            {isRenaming ? (
                <input
                    ref={inputRef}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={handleRenameSubmit}
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent rounded-md w-full"
                />
            ) : (
                <button
                    onClick={onSelect}
                    className="flex-1 text-left px-3 py-2 truncate text-sm"
                >
                    {convo.title}
                </button>
            )}

            {!isRenaming && (
                <div className="relative">
                    <button
                        onClick={(e) => {
                           e.stopPropagation();
                           setIsMenuOpen(prev => !prev);
                        }}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 opacity-0 group-hover:opacity-100 focus:opacity-100"
                        aria-label={`Options for chat "${convo.title}"`}
                    >
                        <Icons.MoreHorizontal className="w-4 h-4" />
                    </button>
                    {isMenuOpen && (
                        <div ref={menuRef} className="absolute right-0 bottom-full mb-1 w-32 bg-white dark:bg-zinc-800 border dark:border-zinc-700 rounded-lg shadow-lg z-10">
                            <button
                                onClick={() => { setIsRenaming(true); setIsMenuOpen(false); }}
                                className="w-full text-left flex items-center px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-t-lg"
                            >
                                <Icons.Edit className="w-4 h-4 mr-2" /> Rename
                            </button>
                            <button
                                onClick={() => { onDelete(); setIsMenuOpen(false); }}
                                className="w-full text-left flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/50 rounded-b-lg"
                            >
                                <Icons.Trash className="w-4 h-4 mr-2" /> Delete
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const ProfileSidebarTrigger: React.FC<{ user: User; onClick: () => void }> = ({ user, onClick }) => {
    const avatarUrl = generateAvatarUrl(user.email);

    return (
        <div className="p-2">
             <button
                onClick={onClick}
                className="w-full flex items-center p-2 text-sm text-gray-800 dark:text-gray-200 rounded-lg text-left transition-all duration-200 sidebar-item-glow hover:bg-gray-200/50 dark:hover:bg-zinc-700/50"
            >
                <img src={avatarUrl} alt="User Avatar" className="w-8 h-8 rounded-full mr-3 flex-shrink-0" />
                <div className="flex-1 truncate">
                    <span className="font-semibold block">{user.username}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-400 block">{user.email}</span>
                </div>
            </button>
        </div>
    );
};


export const Sidebar: React.FC<SidebarProps> = ({
  user,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  isOpen,
  setIsOpen,
  onOpenPreferences,
  onOpenLibrary,
  onToggleProfileSidebar,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredConversations = conversations.filter(convo => 
    convo.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-30 md:hidden sidebar-overlay ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside
        className={`sidebar fixed z-40 flex flex-col w-72 h-dvh glass-sidebar transform ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-2 flex items-center gap-2">
            <div className="relative flex-1">
                 <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                 <input
                    type="text"
                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-200/50 dark:bg-zinc-700/50 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
            </div>
            <button onClick={onNewConversation} className="p-2 rounded-lg hover:bg-gray-200/50 dark:hover:bg-zinc-700/50 flex-shrink-0 sidebar-item-glow" aria-label="New Chat">
                <Icons.Edit className="w-5 h-5"/>
            </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
            <SidebarItem icon={<Icons.Edit className="w-5 h-5 mr-3"/>} label="New chat" onClick={onNewConversation}/>
            <SidebarItem icon={<Icons.Image className="w-5 h-5 mr-3"/>} label="Library" onClick={onOpenLibrary}/>
            <SidebarItem icon={<Icons.Cog className="w-5 h-5 mr-3"/>} label="Personalize" onClick={onOpenPreferences}/>

            <div className="pt-2 mt-2 border-t border-gray-200/50 dark:border-zinc-700/50">
                {searchTerm && filteredConversations.length === 0 ? (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                        No results found for "{searchTerm}"
                    </div>
                ) : (
                    filteredConversations.map((convo) => (
                        <ConversationItem
                            key={convo.id}
                            convo={convo}
                            isActive={activeConversationId === convo.id}
                            isSearchResult={searchTerm.length > 0}
                            onSelect={() => onSelectConversation(convo.id)}
                            onRename={(newTitle) => onRenameConversation(convo.id, newTitle)}
                            onDelete={() => onDeleteConversation(convo.id)}
                        />
                    ))
                )}
            </div>
        </nav>
        <div className="border-t border-gray-200/80 dark:border-zinc-700/80">
            <ProfileSidebarTrigger user={user} onClick={onToggleProfileSidebar} />
        </div>
      </aside>
    </>
  );
};