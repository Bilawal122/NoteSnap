import React, { createContext, useState, useEffect, useContext } from 'react';
import { loadFlashcards, saveFlashcards, addFlashcardSet as addSet } from '../services/flashcardStorage';

const FlashcardsContext = createContext();

export const useFlashcards = () => {
  const context = useContext(FlashcardsContext);
  if (!context) {
    throw new Error('useFlashcards must be used within FlashcardsProvider');
  }
  return context;
};

export const FlashcardsProvider = ({ children }) => {
  const [flashcardSets, setFlashcardSets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load flashcards on mount
  useEffect(() => {
    loadInitialFlashcards();
  }, []);

  const loadInitialFlashcards = async () => {
    const cards = await loadFlashcards();
    setFlashcardSets(cards);
    setLoading(false);
  };

  const addFlashcardSet = async (subject, cards) => {
    const newSet = await addSet(subject, cards);
    if (newSet) {
      setFlashcardSets(prev => [...prev, newSet]);
      return newSet;
    }
    return null;
  };

  const updateFlashcards = async (updatedSets) => {
    await saveFlashcards(updatedSets);
    setFlashcardSets(updatedSets);
  };

  const deleteSet = async (setId) => {
    const updated = flashcardSets.filter(set => set.id !== setId);
    await saveFlashcards(updated);
    setFlashcardSets(updated);
  };

  const refreshFlashcards = async () => {
    await loadInitialFlashcards();
  };

  const value = {
    flashcardSets,
    loading,
    addFlashcardSet,
    updateFlashcards,
    deleteSet,
    refreshFlashcards,
  };

  return (
    <FlashcardsContext.Provider value={value}>
      {children}
    </FlashcardsContext.Provider>
  );
};
