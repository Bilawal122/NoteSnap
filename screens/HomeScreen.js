import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import GradientCard from '../components/GradientCard';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS } from '../constants/theme';

export default function HomeScreen() {
  const dailyChallenges = [
    { id: 1, icon: 'refresh', title: 'Review 20 flashcards', progress: 0.75, current: 15, total: 20, xp: 50 },
    { id: 2, icon: 'checkbox', title: 'Complete 2 quizzes', progress: 0.5, current: 1, total: 2, xp: 100 },
    { id: 3, icon: 'time', title: 'Study for 30 minutes', progress: 0.83, current: 25, total: 30, xp: 75 },
  ];

  const recommendations = [
    { 
      id: 1, 
      icon: 'leaf', 
      title: 'Time to review Biology!', 
      subtitle: '12 cards due for review',
      badge: 'High Priority',
      color: '#06ffa5'
    },
    { 
      id: 2, 
      icon: 'planet', 
      title: 'Physics quiz available', 
      subtitle: 'Test your knowledge on Chapter 5',
      color: '#00bbf9'
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back, Bilawal 👋</Text>
          <Text style={styles.subGreeting}>Knowledge is power. Study smart.</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statValue}>7</Text>
            <Text style={styles.statLabel}>streak</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>🎯</Text>
            <Text style={styles.statValue}>85%</Text>
            <Text style={styles.statLabel}>accuracy</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>⏱️</Text>
            <Text style={styles.statValue}>24.5h</Text>
            <Text style={styles.statLabel}>total</Text>
          </View>
        </View>
      </Animated.View>

      {/* 7 Day Streak Card */}
      <Animated.View entering={FadeInDown.delay(200)}>
        <GradientCard colors={GRADIENTS.primary} style={styles.streakCard}>
          <View style={styles.streakHeader}>
            <View>
              <Text style={styles.streakTitle}>🔥 7 Day Streak! 🔥</Text>
              <Text style={styles.streakSubtitle}>Keep it up! You're on fire!</Text>
            </View>
            <View style={styles.circularProgress}>
              <Text style={styles.progressText}>70%</Text>
            </View>
          </View>
          <View style={styles.flameRow}>
            {[...Array(7)].map((_, i) => (
              <View key={i} style={styles.flameIcon}>
                <Text style={styles.flame}>🔥</Text>
              </View>
            ))}
          </View>
        </GradientCard>
      </Animated.View>

      {/* Daily Challenges */}
      <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Challenges</Text>
          <Text style={styles.xpBadge}>⚡ 225 XP</Text>
        </View>
        {dailyChallenges.map((challenge, index) => (
          <TouchableOpacity 
            key={challenge.id} 
            style={styles.challengeCard}
            activeOpacity={0.8}
            onPress={() => alert('Coming soon!')}
          >
            <View style={styles.challengeIconContainer}>
              <Ionicons name={challenge.icon} size={24} color={COLORS.text} />
            </View>
            <View style={styles.challengeContent}>
              <View style={styles.challengeHeader}>
                <Text style={styles.challengeTitle}>{challenge.title}</Text>
                <Text style={styles.challengePercentage}>{Math.round(challenge.progress * 100)}%</Text>
              </View>
              <View style={styles.progressBarContainer}>
                <View 
                  style={[
                    styles.progressBar, 
                    { width: `${challenge.progress * 100}%` }
                  ]} 
                />
              </View>
              <Text style={styles.challengeSubtitle}>
                {challenge.current}/{challenge.total} · +{challenge.xp} XP
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </Animated.View>

      {/* Recommended for You */}
      <Animated.View entering={FadeInDown.delay(400)} style={styles.section}>
        <Text style={styles.sectionTitle}>Recommended for You</Text>
        {recommendations.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            style={styles.recommendationCard}
            activeOpacity={0.8}
            onPress={() => alert('Coming soon!')}
          >
            <View style={[styles.recIconContainer, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon} size={28} color={item.color} />
            </View>
            <View style={styles.recContent}>
              <View style={styles.recHeader}>
                <Text style={styles.recTitle}>{item.title}</Text>
                {item.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.recSubtitle}>{item.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </Animated.View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: SPACING.xl + 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  streakCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
  },
  streakHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  streakTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  streakSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  circularProgress: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.text,
  },
  progressText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  flameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  flameIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flame: {
    fontSize: 20,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  xpBadge: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.warning,
  },
  challengeCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  challengeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  challengeContent: {
    flex: 1,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  challengePercentage: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.success,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: COLORS.background,
    borderRadius: 3,
    marginBottom: SPACING.xs,
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  challengeSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  recIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  recContent: {
    flex: 1,
  },
  recHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  recTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginRight: SPACING.sm,
  },
  badge: {
    backgroundColor: COLORS.danger + '30',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.danger,
  },
  recSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  bottomSpacer: {
    height: SPACING.xl,
  },
});
