import { GoogleGenAI, Type } from "@google/genai";
import { Task, Priority } from "../types";

// Initialize the client. 
// Note: API_KEY is expected to be available in import.meta.env.VITE_API_KEY
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

export const geminiService = {
  /**
   * Generates a detailed description and subtasks for a vague task title.
   */
  async enhanceTask(title: string, currentDesc: string): Promise<{ description: string; subtasks: string[]; priority: string }> {
    try {
      const prompt = `
        I have a project management task titled: "${title}".
        Current description: "${currentDesc}".
        
        Please act as an expert project manager. 
        1. Write a professional, concise description for this task.
        2. Break it down into 3-5 actionable subtasks.
        3. Suggest a priority level (Low, Medium, or High) based on urgency implied or general complexity.
        
        Return the response in JSON format.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              subtasks: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              priority: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
            },
            required: ["description", "subtasks", "priority"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      return JSON.parse(text);

    } catch (error) {
      console.error("Gemini enhanceTask error:", error);
      throw error;
    }
  },

  /**
   * Chat with the project assistant for general advice.
   */
  async chatWithAssistant(message: string, contextTasks: Task[]): Promise<string> {
    try {
      // Serialize a simplified version of tasks to give context without overwhelming tokens
      const tasksContext = contextTasks.map(t => `- [${t.status}] ${t.title} (Priority: ${t.priority})`).join("\n");
      
      const systemInstruction = `
        You are Nexus, an AI project management assistant.
        You are helpful, concise, and professional.
        Here is the current state of the project tasks:
        ${tasksContext}
        
        Answer the user's question based on this context if relevant.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: message,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      return response.text || "I couldn't generate a response.";
    } catch (error) {
      console.error("Gemini chat error:", error);
      return "Sorry, I'm having trouble connecting to the AI services right now.";
    }
  }
};