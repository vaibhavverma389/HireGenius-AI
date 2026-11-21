const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('./env');

let genAIInstance = null;

const isGeminiConfigured = () => {
  return (
    config.gemini.apiKey &&
    config.gemini.apiKey.trim().length > 15 &&
    !config.gemini.apiKey.includes('placeholder')
  );
};

if (isGeminiConfigured()) {
  try {
    genAIInstance = new GoogleGenerativeAI(config.gemini.apiKey);
    console.log('[Gemini AI] Initialized Google Gemini client.');
  } catch (err) {
    console.error(`[Gemini AI] Initialization error: ${err.message}`);
  }
} else {
  console.warn('[Gemini AI] API key is not configured or using placeholder. AI features will offer structured simulated responses until a valid key is provided in .env.');
}

const getGeminiModel = (modelName = 'gemini-1.5-flash') => {
  if (!genAIInstance) {
    return null;
  }
  return genAIInstance.getGenerativeModel({ model: modelName });
};

module.exports = {
  genAIInstance,
  isGeminiConfigured,
  getGeminiModel,
};
