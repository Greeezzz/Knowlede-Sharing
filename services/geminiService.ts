
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you would want to handle this more gracefully.
  // For this example, we assume it's set in the environment.
  console.warn("API_KEY not found in environment variables. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const getQualityScore = async (content: string): Promise<number> => {
  if (!API_KEY) {
    console.log("Simulating AI score due to missing API key.");
    // Return a random score between 70 and 95 if no API key is present
    return Math.floor(Math.random() * 26) + 70;
  }
  
  try {
    const prompt = `Analyze the following knowledge sharing text for its quality. Consider clarity, accuracy, completeness, and how actionable the information is for a professional audience. Provide a score from 1 to 100, where 1 is very poor and 100 is excellent. Respond with ONLY the numerical score. Do not add any extra text, explanation, or symbols.
    
    Content:
    ---
    ${content}
    ---
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    
    const text = response.text.trim();
    const score = parseInt(text, 10);

    if (isNaN(score) || score < 1 || score > 100) {
      console.error("AI returned an invalid score:", text);
      return 75; // Return a default score on failure
    }

    return score;
  } catch (error) {
    console.error("Error fetching quality score from Gemini API:", error);
    // Return a default score in case of an API error
    return 75;
  }
};