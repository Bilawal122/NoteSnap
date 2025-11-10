import { OPENROUTER_API_KEY } from '../config';

// Store your API key in the app
let API_KEY = OPENROUTER_API_KEY || '';

export const setGeminiApiKey = (key) => {
  API_KEY = key;
};

export const getGeminiApiKey = () => {
  return API_KEY;
};

export const sendMessageToGemini = async (message, conversationHistory = []) => {
  if (!API_KEY) {
    throw new Error('API key not set. Please configure it in Profile settings.');
  }

  try {
    // Build messages array for OpenRouter
    const messages = [
      {
        role: 'system',
        content: 'You are a helpful AI study companion named AI Buddy. You help students understand concepts, create flashcards, explain topics, and quiz them on their notes. Be friendly, encouraging, and educational. Keep responses concise and clear.'
      }
    ];
    
    // Add conversation history
    if (conversationHistory.length > 0) {
      conversationHistory.forEach(msg => {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      });
    }
    
    // Add current message
    messages.push({
      role: 'user',
      content: message
    });

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://notesnap.app',
        'X-Title': 'NoteSnap'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.2-3b-instruct:free',
        messages: messages
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'API request failed');
    }

    return {
      success: true,
      message: data.choices[0].message.content,
    };
  } catch (error) {
    console.error('API Error:', error.message);
    
    return {
      success: false,
      error: error.message || 'Failed to get AI response',
    };
  }
};

export const generateFlashcards = async (topic) => {
  const prompt = `Create 5 flashcards about "${topic}". Format each flashcard as:
Q: [Question]
A: [Answer]

Make them educational and helpful for studying.`;

  return await sendMessageToGemini(prompt);
};

export const explainTopic = async (topic) => {
  const prompt = `Explain "${topic}" in simple terms that a student can understand. Include key points and examples.`;

  return await sendMessageToGemini(prompt);
};
