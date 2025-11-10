import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GradientCard from '../components/GradientCard';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { sendMessageToGemini, generateFlashcards, getGeminiApiKey } from '../services/deepseekAPI';
import { useFlashcards } from '../contexts/FlashcardsContext';

export default function AIScreen() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [flashcardSuccess, setFlashcardSuccess] = useState(false);
  const scrollViewRef = useRef(null);
  const successAnim = useRef(new Animated.Value(0)).current;
  const { addFlashcardSet } = useFlashcards();

  const quickActions = [
    { text: 'Make flashcards from my last upload', action: 'flashcards' },
    { text: 'Explain a topic', action: 'explain' },
  ];

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (scrollViewRef.current && messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleQuickAction = async (action) => {
    if (!getGeminiApiKey()) {
      alert('Please set your Gemini API key in Profile settings first!');
      return;
    }

    if (action === 'flashcards') {
      const topic = 'Biology';
      setIsLoading(true);
      const response = await generateFlashcards(topic);
      setIsLoading(false);

      if (response.success) {
        setMessages([...messages, 
          { role: 'user', content: `Make flashcards about ${topic}` },
          { role: 'assistant', content: response.message }
        ]);
      } else {
        alert('Error: ' + response.error);
      }
    } else if (action === 'explain') {
      alert('Type a topic you want explained!');
    }
  };

  const parseFlashcardsFromResponse = (text) => {
    const cards = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    let currentCard = {};
    
    for (const line of lines) {
      const qMatch = line.match(/^(?:Q:|Question:|\d+\.?\s*Q:|\*\*Q:|\*\*Question:)\s*(.+)/i);
      const aMatch = line.match(/^(?:A:|Answer:|\*\*A:|\*\*Answer:)\s*(.+)/i);
      
      if (qMatch) {
        if (currentCard.question && currentCard.answer) {
          cards.push(currentCard);
        }
        currentCard = { question: qMatch[1].trim().replace(/\*\*/g, '') };
      } else if (aMatch && currentCard.question) {
        currentCard.answer = aMatch[1].trim().replace(/\*\*/g, '');
        cards.push(currentCard);
        currentCard = {};
      }
    }
    
    return cards.length > 0 ? cards : null;
  };

  const extractSubjectFromMessage = (text) => {
    const patterns = [
      /flashcards?\s+(?:about|on|for)\s+([\w\s]+)/i,
      /make\s+([\w\s]+)\s+flashcards?/i,
      /create\s+([\w\s]+)\s+flashcards?/i,
      /flashcards?\s+([\w\s]+)/i,
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }
    
    return 'General';
  };

  const showFlashcardSuccess = () => {
    setFlashcardSuccess(true);
    Animated.sequence([
      Animated.timing(successAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(successAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setFlashcardSuccess(false));
  };

  const handleSend = async () => {
    if (!message.trim()) return;

    if (!getGeminiApiKey()) {
      alert('Please set your API key in Profile settings first!');
      return;
    }

    const userMessage = message.trim();
    const isFlashcardRequest = /(?:make|create|generate).*flashcard|flashcard.*(?:about|on|for)/i.test(userMessage);
    setMessage('');
    
    // Add user message
    const updatedMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(updatedMessages);
    
    // Get AI response
    setIsLoading(true);
    const conversationHistory = updatedMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
    
    let promptMessage = userMessage;
    if (isFlashcardRequest) {
      promptMessage = `Create 5 flashcards about the following topic. Format each as:\nQ: [Question]\nA: [Answer]\n\nTopic: ${userMessage}`;
    }
    
    const response = await sendMessageToGemini(promptMessage, conversationHistory.slice(0, -1));
    setIsLoading(false);

    if (response.success) {
      // Check if this is a flashcard response and parse it
      if (isFlashcardRequest) {
        const flashcards = parseFlashcardsFromResponse(response.message);
        if (flashcards && flashcards.length > 0) {
          const subject = extractSubjectFromMessage(userMessage);
          await addFlashcardSet(subject, flashcards);
          
          // Show a clean confirmation message instead of the full Q&A list
          const confirmationMessage = `✅ Created ${flashcards.length} flashcards about ${subject}! Check them out in the Study tab.`;
          setMessages([...updatedMessages, { role: 'assistant', content: confirmationMessage }]);
          showFlashcardSuccess();
        } else {
          // Fallback if parsing failed
          setMessages([...updatedMessages, { role: 'assistant', content: response.message }]);
        }
      } else {
        setMessages([...updatedMessages, { role: 'assistant', content: response.message }]);
      }
    } else {
      alert('Error: ' + response.error);
      // Remove the user message if AI failed
      setMessages(messages);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.aiIconContainer}>
          <Text style={styles.aiIcon}>🤖</Text>
        </View>
        <View>
          <Text style={styles.headerTitle}>AI Buddy 🤖</Text>
          <Text style={styles.headerSubtitle}>Always here to help</Text>
        </View>
      </View>

      {/* Chat Area */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatArea} 
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        <GradientCard colors={GRADIENTS.secondary} style={styles.welcomeMessage}>
          <Text style={styles.welcomeText}>
            Hey Bilawal! 👋 I'm your AI study companion. I can help you create flashcards, explain topics, or quiz you on your notes!
          </Text>
        </GradientCard>

        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Start a conversation by typing below or use quick actions!</Text>
          </View>
        ) : (
          messages.map((msg, index) => (
            <View
              key={index}
              style={[
                styles.messageBubble,
                msg.role === 'user' ? styles.userMessage : styles.aiMessage
              ]}
            >
              <Text style={styles.messageText}>{msg.content}</Text>
            </View>
          ))
        )}

        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.loadingText}>AI Buddy is thinking...</Text>
          </View>
        )}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        {quickActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickActionButton}
            onPress={() => handleQuickAction(action.action)}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            <Text style={styles.quickActionText} numberOfLines={1}>
              {action.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Success Notification */}
      {flashcardSuccess && (
        <Animated.View
          style={[
            styles.successBanner,
            {
              opacity: successAnim,
              transform: [
                {
                  translateY: successAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-100, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Ionicons name="checkmark-circle" size={24} color="#06ffa5" />
          <Text style={styles.successText}>Flashcards saved to Study! 🎉</Text>
        </Animated.View>
      )}

      {/* Input Bar */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Ask me anything about your notes, Bilawal"
            placeholderTextColor={COLORS.textSecondary}
            value={message}
            onChangeText={setMessage}
            multiline
          />
          <TouchableOpacity 
            style={styles.micButton}
            onPress={() => alert('Voice recording coming soon!')}
          >
            <Ionicons name="mic" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.sendButton, message.trim() && styles.sendButtonActive]}
            onPress={handleSend}
            disabled={!message.trim()}
          >
            <Ionicons 
              name="send" 
              size={20} 
              color={message.trim() ? COLORS.text : COLORS.textSecondary} 
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingTop: SPACING.xl + 20,
    backgroundColor: COLORS.cardBackground,
  },
  aiIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  aiIcon: {
    fontSize: 32,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: SPACING.lg,
  },
  welcomeMessage: {
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  welcomeText: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
  },
  quickActionText: {
    fontSize: 12,
    color: COLORS.text,
    textAlign: 'center',
  },
  inputContainer: {
    padding: SPACING.lg,
    paddingTop: SPACING.sm,
    backgroundColor: COLORS.cardBackground,
    borderTopWidth: 1,
    borderTopColor: COLORS.primary + '20',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    maxHeight: 100,
    paddingVertical: SPACING.sm,
  },
  micButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  sendButtonActive: {
    backgroundColor: COLORS.primary,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
  },
  aiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.cardBackground,
  },
  messageText: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 22,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  successBanner: {
    position: 'absolute',
    top: SPACING.xl + 20,
    left: SPACING.lg,
    right: SPACING.lg,
    backgroundColor: '#06ffa5',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    shadowColor: '#06ffa5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 1000,
  },
  successText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.background,
    flex: 1,
  },
});
