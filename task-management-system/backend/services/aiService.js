const { GoogleGenAI } = require('@google/genai');

const apiKey = process.env.GEMINI_API_KEY;

// Only initialize if API key is present
let ai;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey: apiKey });
}

const generateText = async (prompt) => {
  if (!ai) {
    throw new Error('Gemini API key not configured');
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
};

module.exports = {
  generateText
};
