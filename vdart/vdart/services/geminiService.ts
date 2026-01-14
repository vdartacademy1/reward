
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

export const generateCitation = async (
  nomineeName: string,
  rewardTitle: string,
  votes: number,
  comments: string[]
): Promise<string> => {
  if (!API_KEY) return "AI Summary unavailable: API Key not found.";

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const prompt = `
      As an HR Manager at VDart Software Company, write a professional and inspiring 3-sentence citation for an award ceremony.
      Winner: ${nomineeName}
      Award: ${rewardTitle}
      Votes received: ${votes}
      Sample peer feedback: ${comments.slice(0, 3).join(", ") || "No specific comments provided."}
      
      Make it feel prestigious and specific to the values of a software company like VDart.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Recognition is the greatest motivator.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "";
  }
};
