import { GoogleGenAI } from "@google/genai";

// Safe check for API Key
const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const generateLocalSlangTags = async (productName: string, category: string): Promise<string> => {
  if (!apiKey) {
    console.warn("Gemini API Key missing");
    return "Local, Quality, Hyderabad"; // Fallback
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      You are an expert in Hyderabad hardware store terminology.
      Give me a comma-separated list of 5-8 search tags for the following product.
      Include standard English terms AND local Hyderabadi/Telugu/Hindi slang used by construction workers.
      
      Product: ${productName}
      Category: ${category}
      
      Example for "Iron Nails": Nails, Iron, Mekulu, Khila, Construction
      Example for "PVC Pipe": PVC, Pipe, Nalla, Water Line, Motar Pipe
      
      Return ONLY the CSV string.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "";
  }
};
