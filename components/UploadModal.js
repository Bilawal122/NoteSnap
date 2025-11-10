import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import GradientCard from './GradientCard';
import { COLORS, GRADIENTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { sendMessageToGemini } from '../services/deepseekAPI';
import { useFlashcards } from '../contexts/FlashcardsContext';

const { height } = Dimensions.get('window');

export default function UploadModal({ visible, onClose }) {
  const translateY = useSharedValue(height);
  const [isProcessing, setIsProcessing] = useState(false);
  const { addFlashcardSet } = useFlashcards();

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 20 });
    } else {
      translateY.value = withSpring(height, { damping: 20 });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const uploadOptions = [
    {
      id: 1,
      icon: 'document-text',
      title: 'Upload PDF',
      subtitle: 'Import study notes',
      colors: ['#9b5de5', '#7b2cbf'],
    },
    {
      id: 2,
      icon: 'image',
      title: 'Upload Image',
      subtitle: 'Scan handwritten notes',
      colors: ['#f15bb5', '#d63384'],
    },
    {
      id: 3,
      icon: 'mic',
      title: 'Record Voice Note',
      subtitle: 'Audio lectures',
      colors: ['#00bbf9', '#0096c7'],
    },
  ];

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

  const handleImageUpload = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Please allow access to your photo library.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        setIsProcessing(true);
        
        // Send image to AI for analysis
        const prompt = `Analyze this image and create 5 flashcards based on the content. If it contains text, notes, or educational material, extract key concepts and create Q&A flashcards. Format each as:\nQ: [Question]\nA: [Answer]`;
        
        const response = await sendMessageToGemini(prompt + `\n\nImage data: ${result.assets[0].base64.substring(0, 100)}...`, []);
        
        if (response.success) {
          const flashcards = parseFlashcardsFromResponse(response.message);
          if (flashcards && flashcards.length > 0) {
            await addFlashcardSet('Image Notes', flashcards);
            Alert.alert('Success', `Created ${flashcards.length} flashcards from your image!`);
          } else {
            Alert.alert('No Content', 'Could not extract flashcard content from this image.');
          }
        }
        
        setIsProcessing(false);
        onClose();
      }
    } catch (error) {
      setIsProcessing(false);
      Alert.alert('Error', 'Failed to process image: ' + error.message);
    }
  };

  const handlePDFUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setIsProcessing(true);
        
        // For now, just show file name since PDF text extraction requires additional setup
        Alert.alert(
          'PDF Upload',
          `Selected: ${result.assets[0].name}\n\nNote: Full PDF text extraction requires a backend service. For now, you can manually tell the AI what topics from the PDF you want flashcards about.`,
          [
            { text: 'OK' },
          ]
        );
        
        setIsProcessing(false);
        onClose();
      }
    } catch (error) {
      setIsProcessing(false);
      Alert.alert('Error', 'Failed to select PDF: ' + error.message);
    }
  };

  const handleOptionPress = (option) => {
    if (option.id === 1) {
      handlePDFUpload();
    } else if (option.id === 2) {
      handleImageUpload();
    } else {
      Alert.alert('Coming Soon', `${option.title} feature will be available soon!`);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={onClose}
      >
        <BlurView intensity={20} style={styles.blurView}>
          <Animated.View style={[styles.modalContent, animatedStyle]}>
            <TouchableOpacity activeOpacity={1}>
              <View style={styles.header}>
                <Text style={styles.title}>Upload Content</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={28} color={COLORS.text} />
                </TouchableOpacity>
              </View>

              {isProcessing ? (
                <View style={styles.processingContainer}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text style={styles.processingText}>Processing...</Text>
                </View>
              ) : (
                <View style={styles.optionsContainer}>
                  {uploadOptions.map((option) => (
                    <GradientCard
                      key={option.id}
                      colors={option.colors}
                      onPress={() => handleOptionPress(option)}
                      style={styles.optionCard}
                    >
                      <View style={styles.optionContent}>
                        <View style={styles.iconContainer}>
                          <Ionicons name={option.icon} size={32} color={COLORS.text} />
                        </View>
                        <View style={styles.optionText}>
                          <Text style={styles.optionTitle}>{option.title}</Text>
                          <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                        </View>
                      </View>
                    </GradientCard>
                  ))}
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        </BlurView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  blurView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.cardBackground,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  optionsContainer: {
    gap: SPACING.md,
  },
  optionCard: {
    height: 90,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  processingContainer: {
    paddingVertical: SPACING.xl * 2,
    alignItems: 'center',
  },
  processingText: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: SPACING.md,
  },
});
