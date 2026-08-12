/**
 * Module alias delegating to Groq API implementation.
 * Replaces previous Google Gemini implementation with Groq SDK (llama-3.1-8b-instant).
 */
const { generateAIResponse, clearUserSession } = require('./groq');

module.exports = {
  generateAIResponse,
  clearUserSession
};
