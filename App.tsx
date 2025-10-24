

import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { InputBar } from './components/InputBar';
import { Message } from './components/Message';
import { Icons } from './components/Icons';
import { getScholarAIResponse, generateChatTitle } from './services/geminiService';
import type { ChatMessage, ModelResponse, Conversation, AppMode, DifficultyLevel, SummarizationMode, UserPreferences, StoredImage, User } from './types';
import { initialBotMessage } from './constants';
import { Sidebar } from './components/Sidebar';
import { ProfileSidebar } from './components/ProfileSidebar';
import { AppModeSelector } from './components/AppModeSelector';
import { DifficultyToggle } from './components/DifficultyToggle';
import { SummarizationOptions } from './components/SummarizationOptions';
import { TranslatorOptions } from './components/TranslatorOptions';
import { SuggestedPrompts } from './components/SuggestedPrompts';
import { UserPreferencesModal } from './components/UserPreferencesModal';
import { LibraryModal } from './components/LibraryModal';
import { resizeImage } from './utils/image';
import { LoginPage } from './components/LoginPage';
import { generateUniqueUsername } from './utils/user';

const LOCAL_STORAGE_KEYS = {
    USER: 'scholar-ai-user',
    CONVERSATIONS: 'scholar-ai-conversations',
    ACTIVE_ID: 'scholar-ai-active-id',
    PREFERENCES: 'scholar-ai-preferences',
    LIBRARY_IMAGES: 'scholar-ai-library-images',
    THEME: 'theme',
};

const defaultUserPreferences: UserPreferences = {
    fieldOfStudy: '',
    expertiseLevel: 'Undergraduate',
    learningStyle: 'Analogies',
    responseLanguage: 'English',
    country: '',
    age: undefined,
};

const MAX_HISTORY_LENGTH = 100;

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [isProfileSidebarOpen, setProfileSidebarOpen] = useState(false);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(defaultUserPreferences);
  const [libraryImages, setLibraryImages] = useState<StoredImage[]>([]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem(LOCAL_STORAGE_KEYS.THEME);
    if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load all data from local storage on initial render
  useEffect(() => {
    // This effect runs once on component mount to restore the user session and data,
    // ensuring login persistence until the user explicitly logs out.
    try {
      const savedUser = localStorage.getItem(LOCAL_STORAGE_KEYS.USER);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      const savedConversations = localStorage.getItem(LOCAL_STORAGE_KEYS.CONVERSATIONS);
      if (savedConversations) {
        setConversations(JSON.parse(savedConversations));
      }
      const savedActiveId = localStorage.getItem(LOCAL_STORAGE_KEYS.ACTIVE_ID);
      if (savedActiveId) {
        setActiveConversationId(savedActiveId);
      }
      const savedPrefs = localStorage.getItem(LOCAL_STORAGE_KEYS.PREFERENCES);
      if (savedPrefs) {
        setUserPreferences(JSON.parse(savedPrefs));
      }
      const savedImages = localStorage.getItem(LOCAL_STORAGE_KEYS.LIBRARY_IMAGES);
      if (savedImages) {
        setLibraryImages(JSON.parse(savedImages));
      }
    } catch (error) {
      console.error("Failed to load data from local storage. Clearing potentially corrupted data.", error);
      // If there's an error (e.g., corrupted JSON), clear all app storage to be safe
      // and ensure the user starts with a clean state.
      localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.CONVERSATIONS);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.ACTIVE_ID);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.PREFERENCES);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.LIBRARY_IMAGES);
    }
  }, []);

  // Save conversations to local storage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
      if (activeConversationId) {
        localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVE_ID, activeConversationId);
      }
    } catch (error) {
      console.error("Failed to save conversations to local storage:", error);
    }
  }, [conversations, activeConversationId]);

  // Save preferences to local storage whenever they change
  useEffect(() => {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEYS.PREFERENCES, JSON.stringify(userPreferences));
    } catch (error) {
        console.error("Failed to save preferences to local storage:", error);
    }
  }, [userPreferences]);

  // Save library images to local storage whenever they change
  useEffect(() => {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEYS.LIBRARY_IMAGES, JSON.stringify(libraryImages));
    } catch (error) {
        console.error("Failed to save library images to local storage:", error);
    }
    }, [libraryImages]);
  
  // Theme management
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [conversations, activeConversationId, isLoading]);

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  const updateActiveConversation = (updater: (convo: Conversation) => Conversation) => {
    setConversations(prev =>
      prev.map(c => (c.id === activeConversationId ? updater(c) : c))
    );
  };
  
  const handleNewConversation = () => {
    setAttachedFile(null);

    const currentActiveConversation = conversations.find(c => c.id === activeConversationId);
    // If the current chat is already a new, empty chat, do nothing except close sidebar on mobile.
    if (currentActiveConversation && currentActiveConversation.messages.length === 0) {
        if (window.innerWidth <= 768) {
            setSidebarOpen(false);
        }
        return;
    }

    const newConversationId = uuidv4();
    const newConversation: Conversation = {
        id: newConversationId,
        title: 'New Chat',
        messages: [],
        appMode: 'Tutor',
        difficultyLevel: 'Intermediate',
    };

    setConversations(prev => {
        const updatedConversations = [newConversation, ...prev];
        if (updatedConversations.length > MAX_HISTORY_LENGTH) {
            return updatedConversations.slice(0, MAX_HISTORY_LENGTH);
        }
        return updatedConversations;
    });

    setActiveConversationId(newConversationId);
    if (window.innerWidth <= 768) {
        setSidebarOpen(false);
    }
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    if (window.innerWidth <= 768) {
        setSidebarOpen(false);
    }
  };

  const handleDeleteConversation = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, title: newTitle } : c))
    );
  };
  
  const addImageToLibrary = async (file: File) => {
    if (!file.type.startsWith('image/')) return;

    try {
        const resizedDataUrl = await resizeImage(file, 144);
        const newImage: StoredImage = {
            id: uuidv4(),
            dataUrl: resizedDataUrl,
        };
        setLibraryImages(prev => [newImage, ...prev]);
    } catch (error) {
        console.error("Failed to resize and save image to library:", error);
    }
  };

  const handleSend = async (text: string) => {
    if ((!text.trim() && !attachedFile) || isLoading) return;

    if (attachedFile) {
      await addImageToLibrary(attachedFile);
    }

    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: text,
      image: attachedFile ? URL.createObjectURL(attachedFile) : undefined,
    };
    
    let conversationForApi: Conversation;
    const currentActiveConversation = conversations.find(c => c.id === activeConversationId);
    const isFirstMessageInChat = !currentActiveConversation || currentActiveConversation.messages.length === 0;

    let currentConversationId: string;

    if (currentActiveConversation && activeConversationId) {
        currentConversationId = activeConversationId;
        conversationForApi = {
            ...currentActiveConversation,
            messages: [...currentActiveConversation.messages, userMessage],
        };
        setConversations(prev =>
            prev.map(c => (c.id === currentConversationId ? conversationForApi : c))
        );
    } else {
        // Fallback for the very first message in the app's lifetime.
        currentConversationId = uuidv4();
        conversationForApi = {
            id: currentConversationId,
            title: 'New Chat',
            messages: [userMessage],
            appMode: 'Tutor',
            difficultyLevel: 'Intermediate',
        };
        setConversations(prev => {
            const updatedConversations = [conversationForApi, ...prev];
            if (updatedConversations.length > MAX_HISTORY_LENGTH) {
                return updatedConversations.slice(0, MAX_HISTORY_LENGTH);
            }
            return updatedConversations;
        });
        setActiveConversationId(currentConversationId);
    }

    setIsLoading(true);
    const fileToSend = attachedFile;
    setAttachedFile(null);
    
    try {
      const response = await getScholarAIResponse({
          userQuestion: text, 
          file: fileToSend ?? undefined,
          history: conversationForApi.messages.slice(0, -1), // Send history BEFORE the new message
          appMode: conversationForApi.appMode,
          difficulty: conversationForApi.difficultyLevel,
          summarizationMode: conversationForApi.summarizationMode,
          sourceLang: conversationForApi.sourceLang,
          targetLang: conversationForApi.targetLang,
          userPreferences: userPreferences,
      });

      const modelMessage: ChatMessage = {
        id: uuidv4(),
        role: 'model',
        content: response,
      };

      setConversations(prev =>
          prev.map(c =>
              c.id === currentConversationId ? { ...c, messages: [...c.messages, modelMessage] } : c
          )
      );

      // If it was the first message in the chat, generate a title
      if (isFirstMessageInChat) {
          const newHistory = [userMessage, modelMessage];
          const baseTitle = await generateChatTitle(newHistory);
          
          setConversations(prevConvos => {
              const otherTitles = prevConvos
                  .filter(c => c.id !== currentConversationId)
                  .map(c => c.title);

              let finalTitle = baseTitle;
              // Escape regex special characters from baseTitle
              const escapedTitle = baseTitle.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
              const titleRegex = new RegExp(`^${escapedTitle}(?:-(\\d+))?$`);
              let maxSuffix = -1;

              for (const otherTitle of otherTitles) {
                  const match = otherTitle.match(titleRegex);
                  if (match) {
                      if (match[1] !== undefined) { // Suffix exists, e.g., "Title-02"
                          const suffix = parseInt(match[1], 10);
                          if (suffix > maxSuffix) {
                              maxSuffix = suffix;
                          }
                      } else { // Exact match for base title, e.g., "Title"
                          if (maxSuffix < 0) {
                              maxSuffix = 0;
                          }
                      }
                  }
              }
              
              if (maxSuffix >= 0) {
                  const newSuffix = (maxSuffix + 1).toString().padStart(2, '0');
                  finalTitle = `${baseTitle}-${newSuffix}`;
              }
              
              return prevConvos.map(c =>
                  c.id === currentConversationId ? { ...c, title: finalTitle } : c
              );
          });
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      const errorContent : ModelResponse = {
          type: 'tutor',
          answer: `Apologies, I encountered an error. Please try again.\n**Details:** ${errorMessage}`,
          confidence: 0
      }
      const errorModelMessage: ChatMessage = {
        id: uuidv4(),
        role: 'model',
        content: errorContent
      }
      setConversations(prev =>
          prev.map(c =>
              c.id === currentConversationId ? { ...c, messages: [...c.messages, errorModelMessage] } : c
          )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePreferences = (newPrefs: UserPreferences) => {
    setUserPreferences(newPrefs);
  };

  const handleLogin = (email: string) => {
    // In a real app, you'd fetch existing usernames from your backend.
    // Here, we'll simulate it with a static list.
    const existingUsernames = ['Admin', 'TestUser', 'Scholar', 'User-01']; 

    const username = generateUniqueUsername(email, existingUsernames);
    const newUser: User = { email, username };
    
    setUser(newUser);
    localStorage.setItem(LOCAL_STORAGE_KEYS.USER, JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
    // Optional: clear other user-specific data
    // setConversations([]);
    // setActiveConversationId(null);
  };

  const handleSetSidebarOpen = (isOpen: boolean) => {
      setSidebarOpen(isOpen);
      if (!isOpen) {
        setProfileSidebarOpen(false); // Also close profile sidebar
      }
  };
  
  const handleToggleProfileSidebar = () => {
      if (isSidebarOpen) {
          setProfileSidebarOpen(prev => !prev);
      }
  };

  const messages = activeConversation?.messages ?? [{ id: 'initial', role: 'model', content: initialBotMessage }];
  const showInitialMessage = activeConversation ? activeConversation.messages.length === 0 : true;

  if (!user) {
    return <LoginPage onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="flex h-dvh bg-light-bg dark:bg-dark-bg text-zinc-800 dark:text-gray-100 font-sans">
        <Sidebar 
            user={user}
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={handleSelectConversation}
            onNewConversation={handleNewConversation}
            onDeleteConversation={handleDeleteConversation}
            onRenameConversation={handleRenameConversation}
            isOpen={isSidebarOpen}
            setIsOpen={handleSetSidebarOpen}
            onOpenPreferences={() => setIsPreferencesModalOpen(true)}
            onOpenLibrary={() => setIsLibraryModalOpen(true)}
            onToggleProfileSidebar={handleToggleProfileSidebar}
        />
        
        <ProfileSidebar
            isOpen={isProfileSidebarOpen}
            onClose={() => setProfileSidebarOpen(false)}
            user={user}
            preferences={userPreferences}
            onLogout={handleLogout}
        />

        <UserPreferencesModal
            isOpen={isPreferencesModalOpen}
            onClose={() => setIsPreferencesModalOpen(false)}
            onSave={handleSavePreferences}
            currentPreferences={userPreferences}
        />

        <LibraryModal
            isOpen={isLibraryModalOpen}
            onClose={() => setIsLibraryModalOpen(false)}
            images={libraryImages}
        />

        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'md:ml-72' : 'ml-0'}`}>
        <header className="p-4 border-b border-gray-200 dark:border-zinc-700 flex items-center justify-between">
            <button 
                onClick={() => handleSetSidebarOpen(!isSidebarOpen)} 
                className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-zinc-700"
                aria-label="Toggle Sidebar"
            >
                <Icons.Hamburger className="w-6 h-6" />
            </button>
            <div className="text-center flex-1">
                <h1 className="text-xl font-bold flex items-center justify-center">
                    <Icons.ScholarS className="w-7 h-7 mr-2" /> ScholarAI
                </h1>
            </div>
            <div className="flex items-center space-x-2">
                <button
                    onClick={() => setIsPreferencesModalOpen(true)}
                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-500 dark:text-gray-400"
                    aria-label="User Preferences"
                >
                    <Icons.Cog className="w-5 h-5" />
                </button>
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-500 dark:text-gray-400"
                    aria-label="Toggle dark mode"
                >
                    {theme === 'light' ? <Icons.Moon className="w-5 h-5" /> : <Icons.Sun className="w-5 h-5" />}
                </button>
            </div>
        </header>

        <main className="flex-1 overflow-y-auto min-h-0">
            {showInitialMessage ? (
                <div className={'bg-model-light-bg dark:bg-model-dark-bg'}>
                    <div className="max-w-3xl mx-auto py-6 px-4">
                        <Message message={{ id: 'initial', role: 'model', content: initialBotMessage }} />
                    </div>
                </div>
            ) : (
                messages.map((msg) => (
                    <div key={msg.id} className={msg.role === 'model' ? 'bg-model-light-bg dark:bg-model-dark-bg' : ''}>
                        <div className="max-w-3xl mx-auto py-6 px-4">
                        <Message message={msg} />
                        </div>
                    </div>
                ))
            )}
            {isLoading && (
                <div className={'bg-model-light-bg dark:bg-model-dark-bg'}>
                    <div className="max-w-3xl mx-auto py-6 px-4">
                        <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 dark:bg-zinc-700 flex items-center justify-center">
                                <Icons.ScholarS className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <p className="font-bold">ScholarAI</p>
                                <div className="flex items-center mt-1">
                                    <Icons.Loader className="w-5 h-5 animate-spin mr-2"/>
                                    <p className="text-gray-600 dark:text-gray-300">Thinking...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </main>

        <footer className="p-2 sm:p-4 bg-light-bg dark:bg-dark-bg">
            <div className="max-w-3xl mx-auto">
              {showInitialMessage && <SuggestedPrompts onPromptClick={handleSend} />}
              
              {activeConversation && (
                <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                  <AppModeSelector 
                    currentMode={activeConversation.appMode}
                    onModeChange={(mode) => updateActiveConversation(c => ({...c, appMode: mode}))}
                  />
                  {activeConversation.appMode === 'Tutor' && (
                    <DifficultyToggle
                      currentLevel={activeConversation.difficultyLevel ?? 'Intermediate'}
                      onLevelChange={(level) => updateActiveConversation(c => ({...c, difficultyLevel: level}))}
                    />
                  )}
                  {activeConversation.appMode === 'Summarizer' && (
                    <SummarizationOptions
                      currentMode={activeConversation.summarizationMode ?? 'Short'}
                      onModeChange={(mode) => updateActiveConversation(c => ({...c, summarizationMode: mode}))}
                    />
                  )}
                   {activeConversation.appMode === 'Translator' && (
                    <TranslatorOptions
                      sourceLang={activeConversation.sourceLang ?? 'auto'}
                      targetLang={activeConversation.targetLang ?? 'English'}
                      onSourceChange={(lang) => updateActiveConversation(c => ({...c, sourceLang: lang}))}
                      onTargetChange={(lang) => updateActiveConversation(c => ({...c, targetLang: lang}))}
                    />
                  )}
                </div>
              )}

              <InputBar 
                  onSend={handleSend} 
                  isLoading={isLoading} 
                  attachedFile={attachedFile}
                  onFileChange={setAttachedFile}
                  appMode={activeConversation?.appMode ?? 'Tutor'}
              />
            </div>
        </footer>
        </div>
    </div>
  );
};

export default App;