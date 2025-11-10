import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated as RNAnimated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { updateCardMastery } from '../services/flashcardStorage';
import { useFlashcards } from '../contexts/FlashcardsContext';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

const DIFFICULTY_COLORS = {
  hard: ['#ef476f', '#d63447'],
  medium: ['#ffd60a', '#fca311'],
  easy: ['#06ffa5', '#00d995'],
};

export default function FlashcardScreen({ route, navigation }) {
  const { flashcardSet } = route.params;
  
  // Check if flashcardSet exists and has cards
  if (!flashcardSet || !flashcardSet.cards || flashcardSet.cards.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Ionicons name="alert-circle" size={64} color={COLORS.textSecondary} />
        <Text style={{ color: COLORS.text, fontSize: 18, marginTop: 16 }}>No flashcards found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
          <Text style={{ color: COLORS.primary }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showingAnswer, setShowingAnswer] = useState(false);
  const [completedCards, setCompletedCards] = useState(0);
  const { refreshFlashcards } = useFlashcards();

  const translateY = useSharedValue(0);
  const flipRotation = useSharedValue(0);
  const cardOpacity = useSharedValue(1);
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;

  const currentCard = flashcardSet.cards[currentIndex];
  const progress = ((currentIndex + 1) / flashcardSet.cards.length) * 100;

  useEffect(() => {
    // Entrance animation
    RNAnimated.spring(scaleAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [currentIndex]);

  const flipCard = () => {
    const toValue = isFlipped ? 0 : 180;
    flipRotation.value = withSpring(toValue, {
      damping: 15,
      stiffness: 90,
    });
    setIsFlipped(!isFlipped);
    setShowingAnswer(!showingAnswer);
  };

  const handleDifficulty = async (difficulty) => {
    // Update mastery in storage
    await updateCardMastery(flashcardSet.id, currentCard.id, difficulty);
    await refreshFlashcards();

    // Animate out
    cardOpacity.value = withTiming(0, { duration: 200 });
    
    setTimeout(() => {
      if (currentIndex < flashcardSet.cards.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setCompletedCards(completedCards + 1);
        setIsFlipped(false);
        setShowingAnswer(false);
        flipRotation.value = 0;
        cardOpacity.value = 1;
        
        // Bounce in animation
        RNAnimated.sequence([
          RNAnimated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 0,
            useNativeDriver: true,
          }),
          RNAnimated.spring(scaleAnim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        // Completed all cards
        navigation.goBack();
      }
    }, 250);
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const shouldSwipe = Math.abs(event.translationY) > 100;
      
      if (shouldSwipe && event.translationY < 0) {
        // Swipe up - next card
        translateY.value = withSpring(-SCREEN_HEIGHT);
        runOnJS(handleDifficulty)('medium');
      } else {
        // Snap back
        translateY.value = withSpring(0);
      }
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(
      flipRotation.value,
      [0, 180],
      [0, 180],
      Extrapolate.CLAMP
    );

    const scale = interpolate(
      Math.abs(translateY.value),
      [0, SCREEN_HEIGHT / 2],
      [1, 0.85],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { translateY: translateY.value },
        { rotateY: `${rotateY}deg` },
        { scale },
      ],
      opacity: cardOpacity.value,
    };
  });

  const getMasteryColor = (mastery) => {
    if (mastery >= 80) return '#06ffa5';
    if (mastery >= 50) return '#ffd60a';
    return '#ef476f';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="close" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{flashcardSet.subject}</Text>
          <Text style={styles.headerSubtitle}>
            {currentIndex + 1} / {flashcardSet.cards.length}
          </Text>
        </View>
        <TouchableOpacity style={styles.starButton}>
          <Ionicons name="star-outline" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <RNAnimated.View
            style={[
              styles.progressFill,
              { width: `${progress}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>Mastery: {Math.round(currentCard.mastery)}%</Text>
      </View>

      {/* Swipe Instructions */}
      <View style={styles.instructions}>
        <Text style={styles.instructionText}>Swipe up for next • Tap to flip</Text>
      </View>

      {/* Flashcard */}
      <View style={styles.cardContainer}>
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.card, animatedCardStyle]}>
            <RNAnimated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={flipCard}
                style={styles.cardTouchable}
              >
                <LinearGradient
                  colors={DIFFICULTY_COLORS[currentCard.difficulty]}
                  style={styles.cardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  {/* Difficulty Badge */}
                  <View style={styles.difficultyBadge}>
                    <Text style={styles.difficultyText}>{currentCard.difficulty}</Text>
                  </View>

                  {/* Sound Icon */}
                  <TouchableOpacity style={styles.soundButton}>
                    <Ionicons name="volume-medium" size={24} color="rgba(255,255,255,0.8)" />
                  </TouchableOpacity>

                  {/* Card Content */}
                  <View style={styles.cardContent}>
                    <Text style={styles.cardText}>
                      {showingAnswer ? currentCard.answer : currentCard.question}
                    </Text>
                  </View>

                  {/* Tap to Reveal */}
                  <View style={styles.tapHint}>
                    <Ionicons name="hand-left" size={16} color="rgba(255,255,255,0.6)" />
                    <Text style={styles.tapHintText}>Tap to reveal answer</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </RNAnimated.View>
          </Animated.View>
        </GestureDetector>
      </View>

      {/* Difficulty Buttons */}
      <View style={styles.difficultyButtons}>
        <Text style={styles.difficultyPrompt}>Swipe up for next</Text>
        <Text style={styles.difficultySubtext}>or choose difficulty</Text>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.difficultyButton, { backgroundColor: '#ef476f' }]}
            onPress={() => handleDifficulty('hard')}
          >
            <Text style={styles.buttonText}>Hard</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.difficultyButton, { backgroundColor: '#ffd60a' }]}
            onPress={() => handleDifficulty('medium')}
          >
            <Text style={styles.buttonText}>Medium</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.difficultyButton, { backgroundColor: '#06ffa5' }]}
            onPress={() => handleDifficulty('easy')}
          >
            <Text style={styles.buttonText}>Easy</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Navigation Arrows */}
      <View style={styles.navArrows}>
        <TouchableOpacity
          style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
          onPress={() => {
            if (currentIndex > 0) {
              setCurrentIndex(currentIndex - 1);
              setIsFlipped(false);
              setShowingAnswer(false);
              flipRotation.value = 0;
            }
          }}
          disabled={currentIndex === 0}
        >
          <Ionicons name="chevron-up" size={32} color={currentIndex === 0 ? COLORS.textSecondary : COLORS.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, currentIndex === flashcardSet.cards.length - 1 && styles.navButtonDisabled]}
          onPress={() => {
            if (currentIndex < flashcardSet.cards.length - 1) {
              handleDifficulty('medium');
            }
          }}
          disabled={currentIndex === flashcardSet.cards.length - 1}
        >
          <Ionicons name="chevron-down" size={32} color={currentIndex === flashcardSet.cards.length - 1 ? COLORS.textSecondary : COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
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
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl + 20,
    paddingBottom: SPACING.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  starButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.cardBackground,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  instructions: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  instructionText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: SCREEN_WIDTH - SPACING.lg * 2,
    height: SCREEN_HEIGHT * 0.55,
  },
  cardTouchable: {
    flex: 1,
  },
  cardGradient: {
    flex: 1,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  difficultyBadge: {
    position: 'absolute',
    top: SPACING.lg,
    left: SPACING.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    textTransform: 'lowercase',
  },
  soundButton: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 36,
  },
  tapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  tapHintText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  difficultyButtons: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  difficultyPrompt: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  difficultySubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.background,
  },
  navArrows: {
    position: 'absolute',
    right: SPACING.lg,
    top: '50%',
    marginTop: -60,
    gap: SPACING.md,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
});
