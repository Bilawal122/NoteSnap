// Spaced Repetition Algorithm
// Recommends flashcards based on mastery, difficulty, and last review time

export const calculateCardPriority = (card) => {
  const now = Date.now();
  const daysSinceCreation = (now - card.createdAt) / (1000 * 60 * 60 * 24);
  const daysSinceLastReview = card.lastReviewed 
    ? (now - card.lastReviewed) / (1000 * 60 * 60 * 24)
    : daysSinceCreation;
  
  // Priority factors
  let priority = 0;
  
  // 1. Mastery level (lower mastery = higher priority)
  const masteryFactor = (100 - card.mastery) / 100;
  priority += masteryFactor * 40; // Max 40 points
  
  // 2. Difficulty (hard cards get higher priority)
  const difficultyPoints = {
    hard: 30,
    medium: 20,
    easy: 10,
  };
  priority += difficultyPoints[card.difficulty] || 20;
  
  // 3. Time since last review (use spaced repetition intervals)
  const optimalInterval = calculateOptimalInterval(card.mastery, card.reviewCount || 0);
  const timeRatio = daysSinceLastReview / optimalInterval;
  
  if (timeRatio >= 1) {
    // Overdue for review
    priority += 30 * Math.min(timeRatio, 3); // Max 90 points
  } else {
    // Not yet due
    priority += timeRatio * 15;
  }
  
  return Math.min(priority, 200); // Cap at 200
};

// Calculate optimal review interval based on mastery and review count
export const calculateOptimalInterval = (mastery, reviewCount) => {
  // Spaced repetition intervals in days
  const baseIntervals = [0.5, 1, 2, 4, 7, 14, 30, 60];
  
  // Adjust based on mastery
  const masteryMultiplier = mastery / 100;
  const intervalIndex = Math.min(reviewCount, baseIntervals.length - 1);
  const baseInterval = baseIntervals[intervalIndex];
  
  // Lower mastery = shorter intervals
  return baseInterval * (0.5 + masteryMultiplier * 0.5);
};

// Get recommended flashcards sorted by priority
export const getRecommendedFlashcards = (flashcardSets, limit = 20) => {
  const allCards = [];
  
  // Flatten all cards with their set info
  flashcardSets.forEach(set => {
    set.cards.forEach(card => {
      allCards.push({
        ...card,
        setId: set.id,
        subject: set.subject,
        priority: calculateCardPriority(card),
      });
    });
  });
  
  // Sort by priority (highest first)
  allCards.sort((a, b) => b.priority - a.priority);
  
  // Return top cards
  return allCards.slice(0, limit);
};

// Get cards that need review today
export const getCardsForToday = (flashcardSets) => {
  const now = Date.now();
  const todayCards = [];
  
  flashcardSets.forEach(set => {
    set.cards.forEach(card => {
      const daysSinceLastReview = card.lastReviewed
        ? (now - card.lastReviewed) / (1000 * 60 * 60 * 24)
        : (now - card.createdAt) / (1000 * 60 * 60 * 24);
      
      const optimalInterval = calculateOptimalInterval(card.mastery, card.reviewCount || 0);
      
      // Card is due if time since review >= optimal interval
      if (daysSinceLastReview >= optimalInterval) {
        todayCards.push({
          ...card,
          setId: set.id,
          subject: set.subject,
          priority: calculateCardPriority(card),
        });
      }
    });
  });
  
  // Sort by priority
  todayCards.sort((a, b) => b.priority - a.priority);
  
  return todayCards;
};

// Get weak spots (cards with low mastery)
export const getWeakSpots = (flashcardSets, threshold = 50) => {
  const weakCards = [];
  
  flashcardSets.forEach(set => {
    set.cards.forEach(card => {
      if (card.mastery < threshold) {
        weakCards.push({
          ...card,
          setId: set.id,
          subject: set.subject,
          priority: calculateCardPriority(card),
        });
      }
    });
  });
  
  // Sort by priority
  weakCards.sort((a, b) => b.priority - a.priority);
  
  return weakCards;
};

// Get study statistics
export const getStudyStats = (flashcardSets) => {
  const stats = {
    totalCards: 0,
    cardsToReview: 0,
    weakCards: 0,
    masteredCards: 0,
    averageMastery: 0,
    studyStreak: 0,
  };
  
  const allCards = [];
  
  flashcardSets.forEach(set => {
    set.cards.forEach(card => {
      allCards.push(card);
      stats.totalCards++;
      
      if (card.mastery < 50) stats.weakCards++;
      if (card.mastery >= 80) stats.masteredCards++;
    });
  });
  
  // Calculate average mastery
  if (allCards.length > 0) {
    const totalMastery = allCards.reduce((sum, card) => sum + card.mastery, 0);
    stats.averageMastery = Math.round(totalMastery / allCards.length);
  }
  
  // Calculate cards due for review
  stats.cardsToReview = getCardsForToday(flashcardSets).length;
  
  return stats;
};
