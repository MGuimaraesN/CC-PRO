import { GoogleGenAI } from "@google/genai";
import { Transaction } from '../types';

export const analyzeFinances = async (transactions: Transaction[]): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please configure your environment variables.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Simplify data to save tokens
    const simplifiedData = transactions.slice(0, 50).map(t => ({
      desc: t.description,
      amt: t.amount,
      cat: t.category,
      date: t.date.split('T')[0]
    }));

    const prompt = `
      Act as a Corporate Financial Advisor. 
      Analyze the following recent credit card transactions (JSON format):
      ${JSON.stringify(simplifiedData)}

      Please provide:
      1. A brief summary of spending trends.
      2. Identify any potential anomalies or unusually high expenses.
      3. Suggest one actionable budget optimization.
      
      Format the output in clean Markdown (no JSON). Keep it concise.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No analysis could be generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to connect to the Financial AI Advisor.";
  }
};