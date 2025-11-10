import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GradientCard from '../components/GradientCard';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useFlashcards } from '../contexts/FlashcardsContext';
import { getFlashcardStats } from '../services/flashcardStorage';

export default function StudyScreen({ navigation }) {
  const { flashcardSets, loading } = useFlashcards();
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');

  const subjectColors = {
    Biology: '#06ffa5',
    Physics: '#00bbf9',
    Chemistry: '#ef476f',
    Mathematics: '#9b5de5',
    General: '#f15bb5',
    default: '#9b5de5',
  };

  const getSubjectColor = (subject) => subjectColors[subject] || subjectColors.default;

  // Group flashcards by subject
  const subjectGroups = flashcardSets.reduce((acc, set) => {
    if (!acc[set.subject]) {
      acc[set.subject] = [];
    }
    acc[set.subject].push(set);
    return acc;
  }, {});

  const subjects = [
    { 
      id: 'all', 
      name: 'All Subjects', 
      cards: flashcardSets.reduce((sum, set) => sum + set.cards.length, 0), 
      color: '#9b5de5', 
      icon: 'apps', 
      selected: selectedSubject === 'All Subjects' 
    },
    ...Object.keys(subjectGroups).map((subject, index) => ({
      id: subject,
      name: subject,
      cards: subjectGroups[subject].reduce((sum, set) => sum + set.cards.length, 0),
      color: getSubjectColor(subject),
      icon: 'book',
      selected: selectedSubject === subject,
    })),
  ];

  const filteredSets = selectedSubject === 'All Subjects' 
    ? flashcardSets 
    : flashcardSets.filter(set => set.subject === selectedSubject);

  const stats = getFlashcardStats(flashcardSets);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Study Hub</Text>
        <Text style={styles.subtitle}>
          {flashcardSets.length > 0 ? 'Swipe through your flashcards' : 'Ask AI to create flashcards'}
        </Text>
      </View>

      {/* Stats */}
      {flashcardSets.length > 0 && (
        <View style={styles.section}>
          <GradientCard colors={GRADIENTS.primary} style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{stats.totalCards}</Text>
                <Text style={styles.statLabel}>Total Cards</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statValue}>{stats.totalSets}</Text>
                <Text style={styles.statLabel}>Sets</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statValue}>{stats.averageMastery}%</Text>
                <Text style={styles.statLabel}>Mastery</Text>
              </View>
            </View>
          </GradientCard>
        </View>
      )}

      {/* Select Subject */}
      {subjects.length > 1 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Filter by Subject</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.subjectsRow}>
              {subjects.map((subject) => (
                <TouchableOpacity
                  key={subject.id}
                  style={[
                    styles.subjectChip,
                    subject.selected && styles.subjectChipSelected
                  ]}
                  onPress={() => setSelectedSubject(subject.name)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
                  <Text style={[
                    styles.subjectChipText,
                    subject.selected && styles.subjectChipTextSelected
                  ]}>
                    {subject.name}
                  </Text>
                  <Text style={styles.subjectChipCount}>{subject.cards}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Flashcard Sets */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {flashcardSets.length > 0 ? 'Your Flashcards' : 'No Flashcards Yet'}
        </Text>
        {filteredSets.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="layers-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>No flashcards yet</Text>
            <Text style={styles.emptySubtext}>Ask AI to create flashcards for you!</Text>
          </View>
        ) : (
          filteredSets.map((set) => (
            <GradientCard
              key={set.id}
              colors={[getSubjectColor(set.subject), getSubjectColor(set.subject) + 'CC']}
              onPress={() => navigation.navigate('Flashcard', { flashcardSet: set })}
              style={styles.flashcardSetCard}
            >
              <View style={styles.setContent}>
                <View style={styles.setHeader}>
                  <View style={styles.setIconContainer}>
                    <Ionicons name="layers" size={28} color={COLORS.text} />
                  </View>
                  <View style={styles.setText}>
                    <Text style={styles.setTitle}>{set.subject}</Text>
                    <Text style={styles.setSubtitle}>{set.cards.length} cards</Text>
                  </View>
                  <View style={styles.setMastery}>
                    <Text style={styles.setMasteryText}>
                      {Math.round(set.cards.reduce((sum, c) => sum + c.mastery, 0) / set.cards.length)}%
                    </Text>
                    <Text style={styles.setMasteryLabel}>mastery</Text>
                  </View>
                </View>
                <View style={styles.setFooter}>
                  <Ionicons name="calendar-outline" size={14} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.setDate}>
                    {new Date(set.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            </GradientCard>
          ))
        )}
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: SPACING.lg,
    paddingTop: SPACING.xl + 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  statsCard: {
    padding: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  subjectsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  subjectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  subjectChipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '20',
  },
  subjectDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  subjectChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  subjectChipTextSelected: {
    color: COLORS.primary,
  },
  subjectChipCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  flashcardSetCard: {
    marginBottom: SPACING.md,
    padding: SPACING.lg,
  },
  setContent: {
    gap: SPACING.md,
  },
  setHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  setIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  setText: {
    flex: 1,
  },
  setTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  setSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  setMastery: {
    alignItems: 'flex-end',
  },
  setMasteryText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  setMasteryLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  setFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  setDate: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  bottomSpacer: {
    height: SPACING.xl,
  },
});
