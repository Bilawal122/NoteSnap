import AsyncStorage from '@react-native-async-storage/async-storage';

const FLASHCARDS_KEY = '@notesnap_flashcards';

export const saveFlashcards = async (flashcards) => {
  try {
    await AsyncStorage.setItem(FLASHCARDS_KEY, JSON.stringify(flashcards));
    return true;
  } catch (error) {
    console.error('Error saving flashcards:', error);
    return false;
  }
};

export const loadFlashcards = async () => {
  try {
    const data = await AsyncStorage.getItem(FLASHCARDS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading flashcards:', error);
    return [];
  }
};

export const addFlashcardSet = async (subject, cards) => {
  try {
    const existing = await loadFlashcards();
    const newSet = {
      id: Date.now().toString(),
      subject,
      cards: cards.map((card, index) => ({
        id: `${Date.now()}_${index}`,
        question: card.question,
        answer: card.answer,
        difficulty: 'medium',
        mastery: 0,
        reviewCount: 0,
        lastReviewed: null,
        createdAt: Date.now(),
      })),
      createdAt: Date.now(),
    };
    
    const updated = [...existing, newSet];
    await saveFlashcards(updated);
    return newSet;
  } catch (error) {
    console.error('Error adding flashcard set:', error);
    return null;
  }
};

export const updateCardMastery = async (setId, cardId, difficulty) => {
  try {
    const flashcards = await loadFlashcards();
    const updated = flashcards.map(set => {
      if (set.id === setId) {
        return {
          ...set,
          cards: set.cards.map(card => {
            if (card.id === cardId) {
              let masteryChange = 0;
              if (difficulty === 'easy') masteryChange = 20;
              else if (difficulty === 'medium') masteryChange = 10;
              else if (difficulty === 'hard') masteryChange = 5;
              
              return {
                ...card,
                difficulty,
                mastery: Math.min(100, card.mastery + masteryChange),
                reviewCount: (card.reviewCount || 0) + 1,
                lastReviewed: Date.now(),
              };
            }
            return card;
          }),
        };
      }
      return set;
    });
    
    await saveFlashcards(updated);
    return true;
  } catch (error) {
    console.error('Error updating mastery:', error);
    return false;
  }
};

export const deleteFlashcardSet = async (setId) => {
  try {
    const flashcards = await loadFlashcards();
    const updated = flashcards.filter(set => set.id !== setId);
    await saveFlashcards(updated);
    return true;
  } catch (error) {
    console.error('Error deleting flashcard set:', error);
    return false;
  }
};

export const getFlashcardStats = (flashcardSets) => {
  const totalCards = flashcardSets.reduce((sum, set) => sum + set.cards.length, 0);
  const totalMastery = flashcardSets.reduce((sum, set) => {
    const setMastery = set.cards.reduce((s, card) => s + card.mastery, 0);
    return sum + setMastery;
  }, 0);
  const averageMastery = totalCards > 0 ? Math.round(totalMastery / totalCards) : 0;
  
  return {
    totalCards,
    averageMastery,
    totalSets: flashcardSets.length,
  };
};
