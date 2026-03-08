
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const moderateMessage = async (content: string): Promise<{ isToxic: boolean; reason?: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following message for toxicity, hate speech, or harassment. Return JSON only.
      Message: "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isToxic: { type: Type.BOOLEAN },
            reason: { type: Type.STRING }
          },
          required: ["isToxic"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Moderation Error:", error);
    return { isToxic: false };
  }
};

export const getAISummary = async (messages: string[]): Promise<string> => {
  try {
    const chatLog = messages.join("\n");
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Please summarize the following chat conversation history into 3-4 bullet points of the key topics discussed:
      
      ${chatLog}`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "Could not generate summary.";
  } catch (error) {
    console.error("Summarization Error:", error);
    return "Error generating summary.";
  }
};

export const chatWithAI = async (message: string, history: { role: 'user' | 'model'; text: string }[]): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [
        ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text }] })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: "You are Nexus AI, the built-in assistant for this enterprise chat application. You are helpful, professional, and concise."
      }
    });
    return response.text || "I'm having trouble thinking right now.";
  } catch (error) {
    console.error("AI Chat Error:", error);
    return "Something went wrong with my circuits.";
  }
};
