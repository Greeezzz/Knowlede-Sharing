
import { GoogleGenAI } from "@google/genai";

// This will be undefined in local development without a build step.
// The app is designed to fall back gracefully.
// On Vercel, this will be populated from Environment Variables.
const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | null = null;

// Lazily initialize the AI client only when an API key is available.
// This prevents the app from crashing on start if the key is missing.
if (API_KEY) {
  try {
    ai = new GoogleGenAI({ apiKey: API_KEY });
  } catch (e) {
    console.error("Failed to initialize GoogleGenAI. AI features will not work.", e);
    ai = null;
  }
} else {
    console.warn("API_KEY not found in environment variables. AI features will use a fallback simulation.");
}

export const getQualityScore = async (content: string): Promise<number> => {
  // If the client failed to initialize or the key was missing, use the fallback.
  if (!ai) {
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
