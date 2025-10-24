

import { GoogleGenAI, Type, Part } from "@google/genai";
import type { ModelResponse, ChatMessage, AppMode, DifficultyLevel, SummarizationMode, GroundingSource, UserPreferences } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Schemas for Structured JSON Responses ---

const tutorSchema = {
    type: Type.OBJECT,
    properties: {
        answer: { type: Type.STRING },
        confidence: { type: Type.INTEGER },
        explanation: { type: Type.STRING },
    },
    required: ['answer', 'confidence'],
};

const summarySchema = {
    type: Type.OBJECT,
    properties: {
        tldr: { type: Type.STRING },
        keyConcepts: { 
            type: Type.ARRAY, 
            items: { 
                type: Type.OBJECT,
                properties: { concept: { type: Type.STRING }, definition: { type: Type.STRING } },
                required: ['concept', 'definition']
            } 
        },
        chapterSummary: { 
            type: Type.ARRAY, 
            items: { 
                type: Type.OBJECT,
                properties: { chapter: { type: Type.STRING }, points: { type: Type.ARRAY, items: { type: Type.STRING } } },
                required: ['chapter', 'points']
            }
        },
        importantTerms: { type: Type.ARRAY, items: { type: Type.STRING } },
        studyQuestions: { 
            type: Type.ARRAY, 
            items: {
                type: Type.OBJECT,
                properties: { question: { type: Type.STRING }, answer: { type: Type.STRING } },
                required: ['question', 'answer']
            }
        },
        validationHighlights: { type: Type.ARRAY, items: { type: Type.STRING } },
        sourcesUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ['tldr', 'keyConcepts', 'chapterSummary', 'importantTerms', 'studyQuestions', 'validationHighlights', 'sourcesUsed']
};

const translationSchema = {
    type: Type.OBJECT,
    properties: {
        translation: { type: Type.STRING },
        explanation: { type: Type.STRING },
        alternatives: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: { term: { type: Type.STRING }, recommendation: { type: Type.STRING } },
                required: ['term', 'recommendation']
            }
        }
    },
    required: ['translation', 'explanation', 'alternatives']
}

// --- Helper Functions ---

const fileToGenerativePart = async (file: File): Promise<Part> => {
    const base64EncodedData = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: {
        data: base64EncodedData,
        mimeType: file.type,
      },
    };
};

const safelyParseJson = (text: string, type: string) => {
    try {
        const json = JSON.parse(text);
        json.type = type; // Inject the discriminator
        return json;
    } catch (e) {
        console.error("Failed to parse response:", text);
        // Fallback for non-JSON responses
        if (type === 'tutor') {
            return { type: 'tutor', answer: text, confidence: 80 };
        }
        throw new Error(`Could not get a valid JSON response from the AI for type: ${type}.`);
    }
}

// --- Main API Call Logic ---

interface GetResponseParams {
    userQuestion: string;
    file?: File;
    history: ChatMessage[];
    appMode: AppMode;
    difficulty?: DifficultyLevel;
    summarizationMode?: SummarizationMode;
    sourceLang?: string;
    targetLang?: string;
    userPreferences?: UserPreferences;
}

export const getScholarAIResponse = async (params: GetResponseParams): Promise<ModelResponse> => {
    const { userQuestion, file, history, appMode, difficulty, summarizationMode, sourceLang, targetLang, userPreferences } = params;

    const modelName = 'gemini-2.5-pro';
    const config: any = {
        responseMimeType: "application/json",
    };
    const parts: Part[] = [];
    
    let systemInstruction = "";

    // Start with user preferences if they exist and are meaningful (e.g., field of study is filled)
    if (userPreferences && userPreferences.fieldOfStudy) {
        systemInstruction += `The user has set the following preferences for your interaction. Adhere to them closely.\n`;
        systemInstruction += `- Field of Study: ${userPreferences.fieldOfStudy}\n`;
        systemInstruction += `- Expertise Level: ${userPreferences.expertiseLevel}\n`;
        systemInstruction += `- Preferred Learning Style: ${userPreferences.learningStyle}. Incorporate this into your explanations.\n`;
        if (userPreferences.country) {
            systemInstruction += `- Country for Educational Context: ${userPreferences.country}. When providing information, prioritize sources and educational materials (like textbooks) used in this country's schools, colleges, and universities.\n`;
        }
        systemInstruction += `\n`;
    }

    // Add mode-specific instructions
    switch (appMode) {
        case 'Tutor':
            config.responseSchema = tutorSchema;
            systemInstruction += `You are ScholarAI, an AI tutor. Respond in valid JSON. The user's requested difficulty level is ${difficulty}. If they ask for steps, provide them in the 'explanation' field.`;
            // Add language preference for Tutor mode
            if (userPreferences?.responseLanguage) {
                systemInstruction += `\nAll your responses MUST be in this language: ${userPreferences.responseLanguage}.`;
            }
            break;
        case 'Summarizer':
            config.responseSchema = summarySchema;
            systemInstruction += `You are a text summarization specialist. Analyze the provided text and respond in valid JSON. The user wants a "${summarizationMode}" style summary.`;
             // Add language preference for Summarizer mode
             if (userPreferences?.responseLanguage) {
                systemInstruction += `\nYour summary MUST be in this language: ${userPreferences.responseLanguage}.`;
            }
            break;
        case 'Translator':
            // Translator mode ignores the default language preference in favor of explicit UI choices.
            config.responseSchema = translationSchema;
            systemInstruction += `You are a polyglot translation expert. Provide a translation and detailed explanation in valid JSON. The user wants to translate from "${sourceLang}" to "${targetLang}".`;
            break;
    }
    
    config.systemInstruction = systemInstruction.trim();

    if (file) {
        parts.push(await fileToGenerativePart(file));
    }
    parts.push({ text: userQuestion });

    const contents = history.length > 0
        ? [...history.map(msg => ({
                role: msg.role,
                parts: [{ text: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)}]
            })), { role: 'user', parts }]
        : [{ role: 'user', parts }];
    
    const response = await ai.models.generateContent({
        model: modelName,
        // @ts-ignore - The SDK types might not be perfectly aligned with history format but it works
        contents: contents,
        config: config,
    });
    
    // Parse response based on mode
    switch (appMode) {
        case 'Tutor':
            return safelyParseJson(response.text, 'tutor') as ModelResponse;
        case 'Summarizer':
            // Simple check if it's a transcript-like file
            if (file?.name.endsWith('.txt') || userQuestion.toLowerCase().includes('transcript')) {
                 return safelyParseJson(response.text, 'transcript_summary') as ModelResponse;
            }
            return safelyParseJson(response.text, 'summary') as ModelResponse;
        case 'Translator':
            return safelyParseJson(response.text, 'translation') as ModelResponse;
        default:
            return { type: 'tutor', answer: response.text, confidence: 80 };
    }
};

export const generateChatTitle = async (history: ChatMessage[]): Promise<string> => {
    if (!history || history.length < 2) return "New Chat";

    const userMessage = history[0].content as string;
    const modelResponse = history[1].content as ModelResponse;
    let modelAnswer: string;
    if (typeof modelResponse === 'string') {
        modelAnswer = modelResponse;
    } else {
        switch (modelResponse.type) {
            case 'tutor':
                modelAnswer = modelResponse.answer;
                break;
            case 'summary':
                modelAnswer = modelResponse.tldr;
                break;
            case 'transcript_summary':
                modelAnswer = modelResponse.summary;
                break;
            case 'translation':
                modelAnswer = modelResponse.translation;
                break;
            default:
                modelAnswer = ''; // Fallback
        }
    }

    const prompt = `Generate a very short, concise title (4 words max) for the following conversation:\n\nUSER: "${userMessage}"\nASSISTANT: "${modelAnswer}"\n\nTITLE:`;
    
    try {
        const response = await ai.models.generateContent({
             model: 'gemini-2.5-flash',
             contents: prompt,
        });
        return response.text.trim().replace(/"/g, ''); // Clean up response
    } catch (e) {
        console.error("Failed to generate title:", e);
        return "New Chat";
    }
}