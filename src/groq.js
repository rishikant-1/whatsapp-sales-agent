const Groq = require('groq-sdk');
const { GROQ_API_KEY, GROQ_MODEL, SYSTEM_PROMPT } = require('./config');

// In-memory storage for per-user chat histories
// Map<userId, Array<{ role: 'user' | 'assistant', content: string }>>
const chatHistories = new Map();

let groqClient = null;

/**
 * Initialize or get Groq SDK instance
 */
function getGroqClient() {
  const apiKey = String(GROQ_API_KEY || '').trim().replace(/^["']|["']$/g, '');

  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    throw new Error('GROQ_API_KEY is not configured in .env file.');
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey });
  }

  return groqClient;
}

/**
 * Get or initialize conversation history for a WhatsApp contact
 * @param {string} userId - Unique WhatsApp sender ID
 * @returns {Array<{role: string, content: string}>}
 */
function getOrCreateChatHistory(userId) {
  if (!chatHistories.has(userId)) {
    chatHistories.set(userId, []);
  }
  return chatHistories.get(userId);
}

/**
 * Generate AI response for incoming message using Groq SDK
 * @param {string} userId - WhatsApp sender ID
 * @param {string} userMessage - Text content of incoming WhatsApp message
 * @returns {Promise<string>} AI generated response
 */
async function generateAIResponse(userId, userMessage) {
  const primaryModel = GROQ_MODEL || 'llama-3.1-8b-instant';

  try {
    console.log(`[Groq API] Processing request for ${userId} using ${primaryModel}...`);

    const groq = getGroqClient();
    const history = getOrCreateChatHistory(userId);

    // Keep history manageable (last 20 messages max to stay within context window)
    const recentHistory = history.slice(-20);

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...recentHistory,
      { role: 'user', content: userMessage }
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages,
      model: primaryModel,
      temperature: 0.7,
      max_tokens: 1024
    });

    const responseText = chatCompletion.choices[0]?.message?.content || '';

    if (!responseText) {
      throw new Error('Empty response received from Groq API.');
    }

    // Save history turns
    history.push({ role: 'user', content: userMessage });
    history.push({ role: 'assistant', content: responseText });

    console.log(`[Groq API] Successfully generated response for ${userId}`);
    return responseText;
  } catch (error) {
    const errorMessage = error && error.message ? String(error.message) : String(error);
    console.error(`[Groq API Error] Primary model (${primaryModel}) failed for ${userId}:`, errorMessage);

    if (errorMessage.includes('429') || errorMessage.includes('Rate limit') || errorMessage.includes('Quota')) {
      return '⚠️ Groq API rate limit reached. Please wait a moment and try again.';
    }

    if (errorMessage.includes('GROQ_API_KEY') || errorMessage.includes('API key') || errorMessage.includes('401')) {
      return '⚠️ Sorry, my AI service is currently unconfigured or has an invalid API key. Please set a valid GROQ_API_KEY in the backend server.';
    }

    return 'Thanks for reaching out! Learn how WebSpire helps restaurants save up to 30% in food aggregator commissions and get more direct orders at https://webspire.in';
  }
}

/**
 * Reset conversation history for a specific user
 * @param {string} userId 
 */
function clearUserSession(userId) {
  chatHistories.delete(userId);
  console.log(`[Groq API] Cleared chat session for ${userId}`);
}

module.exports = {
  generateAIResponse,
  clearUserSession
};
