

// The mode of the entire application
export type AppMode = 'Tutor' | 'Summarizer' | 'Translator';

// Options for each mode
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type SummarizationMode = 'TL;DR' | 'Short' | 'Detailed' | 'Chapter wise';

// Generic types
export interface GroundingSource {
    uri: string;
    title: string;
}

// Response types from the AI. Each has a unique 'type' discriminator.
export interface ScholarAIResponse {
  type: 'tutor';
  answer: string;
  confidence: number;
  explanation?: string;
  sources?: GroundingSource[];
}

export interface ScholarAISummaryResponse {
  type: 'summary';
  tldr: string;
  keyConcepts: Array<{ concept: string; definition: string; }>;
  chapterSummary: Array<{ chapter: string; points: string[]; }>;
  importantTerms: string[];
  studyQuestions: Array<{ question: string; answer: string; }>;
  validationHighlights: string[];
  sourcesUsed: string[];
}

export interface ScholarAITranscriptSummaryResponse {
  type: 'transcript_summary';
  summary: string;
  timeline: Array<{ timestamp: string; idea: string; }>;
  studyQuestions: string[];
}

export interface PolyglotTutorResponse {
  type: 'translation';
  translation: string;
  explanation: string;
  alternatives: Array<{ term: string; recommendation: string; }>;
}

// A union of all possible AI response structures.
export type ModelResponse = ScholarAIResponse | ScholarAISummaryResponse | ScholarAITranscriptSummaryResponse | PolyglotTutorResponse;

// A single message in a conversation.
export interface ChatMessage {
  id: string; // Use string for unique IDs
  role: 'user' | 'model';
  content: string | ModelResponse;
  image?: string;
}

// A full conversation thread.
export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  // Store mode settings with the conversation
  appMode: AppMode;
  difficultyLevel?: DifficultyLevel;
  summarizationMode?: SummarizationMode;
  sourceLang?: string;
  targetLang?: string;
}

// An image stored in the user's library.
export interface StoredImage {
    id: string;
    dataUrl: string;
}

// User-specific preferences to tailor the AI's behavior.
export interface UserPreferences {
  fieldOfStudy: string;
  expertiseLevel: 'High School' | 'Undergraduate' | 'College' | 'Graduate' | 'Professional';
  learningStyle: 'Analogies' | 'Code Examples' | 'Formal Definitions' | 'Step-by-step';
  responseLanguage: string;
  country: string;
  age?: number;
}

// A logged-in user.
export interface User {
    email: string;
    username: string;
}