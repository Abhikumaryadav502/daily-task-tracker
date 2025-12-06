import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, Task } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generatePlanSuggestion = async (currentTasks: Task[], mood: string): Promise<string> => {
  try {
    const prompt = `
      You are TechX TimeOS, a futuristic 2026 productivity system.
      User's Mood: ${mood}.
      Current Tasks: ${currentTasks.map(t => `${t.title} (${t.startTime})`).join(', ')}.
      
      Give a 1-sentence strategic tip to optimize this schedule based on the mood. 
      Use futuristic/cyberpunk slang (e.g., "Mainframe optimized", "Neural sync", "Efficiency 110%").
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "Systems nominal. Proceed with current trajectory.";
  } catch (error) {
    return "AI Uplink Offline.";
  }
};

export const chatWithAI = async (history: ChatMessage[], message: string): Promise<string> => {
  try {
    const chatHistory = history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }));

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: "You are TechX TimeOS. You help manage tasks, habits, and time. You are concise, encouraging, and use a neon-future aesthetic in your language. You are an advanced AI integrated into the user's neural link.",
      },
      history: chatHistory
    });

    const result = await chat.sendMessage({ message });
    return result.text || "Processing neural request...";
  } catch (error) {
    return "Connection interrupted.";
  }
};

export const parseVoiceCommand = async (transcript: string): Promise<{title: string, category: string, duration: number, startTime: string} | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze this command: "${transcript}". Extract task details. 
            If no time specified, guess based on context or use "09:00". 
            If no duration, default to 30.
            Return JSON.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        category: { type: Type.STRING },
                        duration: { type: Type.NUMBER },
                        startTime: { type: Type.STRING, description: "HH:mm format 24hr" }
                    }
                }
            }
        });
        
        return JSON.parse(response.text || "null");
    } catch (e) {
        console.error("Voice Parse Error", e);
        return null;
    }
};

// Advanced: AI Re-scheduling logic
export const optimizeSchedule = async (tasks: Task[], energyLevel: string): Promise<Task[]> => {
    try {
        const prompt = `
            My energy level is ${energyLevel}.
            Here are my tasks (JSON): ${JSON.stringify(tasks)}.
            Re-order these tasks to optimize for my energy. 
            High energy = hard tasks first. Low energy = easy tasks first.
            Do not change IDs. Update startTime to flow logically from 09:00.
            Return the full JSON array of tasks.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            title: { type: Type.STRING },
                            category: { type: Type.STRING },
                            startTime: { type: Type.STRING },
                            duration: { type: Type.NUMBER },
                            priority: { type: Type.STRING },
                            completed: { type: Type.BOOLEAN },
                            energyLevel: { type: Type.STRING }
                        }
                    }
                }
            }
        });

        const newOrder = JSON.parse(response.text || "[]");
        if (newOrder.length === 0) return tasks;
        
        // Merge back (to keep other props safe)
        return tasks.map(t => {
            const updated = newOrder.find((n: Task) => n.id === t.id);
            return updated ? { ...t, startTime: updated.startTime } : t;
        }).sort((a,b) => a.startTime.localeCompare(b.startTime));

    } catch (e) {
        console.error("Optimize Error", e);
        return tasks;
    }
}