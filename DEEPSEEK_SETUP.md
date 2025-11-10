# DeepSeek API Setup Guide

## ✅ What's Been Added

I've successfully integrated the DeepSeek API into your NoteSnap app! Here's what's now available:

### Features:
- **AI Chat**: Real AI-powered conversations with your study companion
- **Smart Responses**: Context-aware answers to help you learn
- **Quick Actions**: Generate flashcards and explain topics instantly
- **Conversation History**: The AI remembers your chat context
- **Secure API Key Storage**: Your key is stored securely in the app

## 🔑 How to Set Up Your API Key

### Step 1: Get Your DeepSeek API Key
1. Go to [https://platform.deepseek.com](https://platform.deepseek.com)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (it starts with `sk-`)

### Step 2: Add the Key to Your App
1. Open the NoteSnap app on your phone
2. Tap on the **Profile** tab (bottom right)
3. Tap on **"DeepSeek API Key"** at the top of the menu
4. Paste your API key into the text field
5. Tap **Save**

### Step 3: Start Using AI!
1. Go to the **AI** tab (bottom left)
2. Type any question or use the quick actions
3. The AI will respond to help you study!

## 💡 What You Can Do

### Chat Examples:
- "Explain photosynthesis in simple terms"
- "Create a quiz about the American Revolution"
- "Help me understand calculus derivatives"
- "Make flashcards about cell biology"

### Quick Actions:
- **Make flashcards**: Generates 5 study flashcards on a topic
- **Explain a topic**: Get clear explanations with examples

## 🔒 Security Notes

- Your API key is stored locally in the app (not on any server)
- The key is only sent to DeepSeek's official API
- Never share your API key with anyone
- You can change it anytime in Profile settings

## 📝 Technical Details

### New Files:
- `services/deepseekAPI.js` - API integration service
- Modified `screens/AIScreen.js` - Real AI chat functionality
- Modified `screens/ProfileScreen.js` - API key configuration

### Dependencies Added:
- `axios` - For API requests
- `@react-native-async-storage/async-storage` - For data storage

## 🎯 Next Steps

Your AI features are ready to use! Just add your API key and start chatting with your AI study companion.

Need help? The AI will guide you through studying, creating flashcards, and understanding complex topics.

Happy studying! 🚀📚
