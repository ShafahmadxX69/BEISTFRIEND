
import { GoogleGenAI } from "@google/genai";
import { ProductionItem } from '../types';

/**
 * Provides high-level production insights.
 * Uses the recommended GoogleGenAI initialization and generateContent method.
 */
export const getProductionInsights = async (data: ProductionItem[]): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return "API Key is missing. AI advisor is currently offline.";

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    As the "Emilio Command" AI Assistant for BEIS BASE manufacturing, analyze this data:
    ${JSON.stringify(data.slice(0, 15))}
    Provide a high-level summary of production efficiency. 
    Identify the top performing product models and any potential bottlenecks.
    Be concise, use emojis (bags, suitcases, charts), and speak professionally yet enthusiastically.
    Format with Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Accessing .text property directly as per guidelines
    return response.text || "No insights available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The AI advisor is taking a short break. Please try again soon.";
  }
};

/**
 * Handles user chat queries using Gemini.
 * Fixes the "askGemini" export error in AIChat.tsx.
 */
export const askGemini = async (message: string, data: ProductionItem[]): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return "API Key is missing.";

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Context: Current production data (subset): ${JSON.stringify(data.slice(0, 10))}
    User Message: ${message}
    
    Instructions: You are the BEIS BASE Operations Assistant. Help the user understand their production status. 
    Be helpful, brief, and use a friendly tone.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "I processed your request but have no specific answer.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I'm having trouble thinking right now. Please ask again in a moment.";
  }
};
