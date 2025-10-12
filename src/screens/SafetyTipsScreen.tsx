/**
 * SafetyTipsScreen
 *
 * Displays safety guidelines and resources for users
 * - Meeting safety tips
 * - Marriott safety resources
 * - Emergency contacts
 * - Travel safety guidelines
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { StackNavigationProp } from '@react-navigation/stack';
import { ProfileStackParamList } from '../navigation/ProfileStack';

type SafetyTipsScreenProps = {
  navigation: StackNavigationProp<ProfileStackParamList, 'SafetyTips'>;
};

interface SafetyTip {
  icon: string;
  title: string;
  description: string;
}

interface EmergencyContact {
  name: string;
  number: string;
  description: string;
}

const SAFETY_TIPS: SafetyTip[] = [
  {
    icon: '👥',
    title: 'Meet in Public Places',
    description: 'Always meet new travel companions in public hotel areas like the lobby, restaurant, or pool area.',
  },
  {
    icon: '👨‍👩‍👧‍👦',
    title: 'Tell Someone',
    description: 'Let a friend or family member know your plans, including who you\'re meeting and where.',
  },
  {
    icon: '📱',
    title: 'Keep Your Phone Charged',
    description: 'Ensure your phone is fully charged and you have emergency contacts saved.',
  },
  {
    icon: '🚗',
    title: 'Use Your Own Transportation',
    description: 'Arrange your own transportation to and from meetings. Don\'t share your room number.',
  },
  {
    icon: '🍷',
    title: 'Stay Alert',
    description: 'Never leave your drink unattended. Stay aware of your surroundings at all times.',
  },
  {
    icon: '🔒',
    title: 'Protect Personal Information',
    description: 'Don\'t share sensitive information like your home address, financial details, or travel documents.',
  },
  {
    icon: '🚩',
    title: 'Trust Your Instincts',
    description: 'If something feels wrong, it probably is. Don\'t hesitate to leave or ask for help.',
  },
  {
    icon: '📸',
    title: 'Video Calls First',
    description: 'Consider having a video call before meeting in person to verify identity.',
  },
];

const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    name: 'Emergency Services',
    number: '911',
    description: 'For immediate life-threatening emergencies',
  },
  {
    name: 'Hotel Security',
    number: 'Contact Front Desk',
    description: 'For non-emergency safety concerns at the hotel',
  },
  {
    name: 'National Sexual Assault Hotline',
    number: '1-800-656-4673',
    description: '24/7 confidential support',
  },
  {
    name: 'National Domestic Violence Hotline',
    number: '1-800-799-7233',
    description: '24/7 confidential support and resources',
  },
];

const MARRIOTT_RESOURCES = [
  {
    title: 'Marriott Safety Resources',
    url: 'https://www.marriott.com/about/safety-and-security.mi',
  },
  {
    title: 'Travel Safety Tips',
    url: 'https://www.marriott.com/about/safety-and-security.mi',
  },
];

export default function SafetyTipsScreen({ navigation }: SafetyTipsScreenProps) {
  const handleCallEmergency = (name: string, number: string) => {
    if (number === 'Contact Front Desk') {
      Alert.alert(
        'Hotel Security',
        'Contact your hotel\'s front desk or dial 0 from your room phone for security assistance.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      `Call ${name}`,
      `Do you want to call ${number}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call',
          onPress: () => {
            const phoneNumber = number.replace(/[^0-9]/g, '');
            Linking.openURL(`tel:${phoneNumber}`);
          },
        },
      ]
    );
  };

  const handleOpenResource = async (title: string, url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Unable to open this link');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open link');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Safety Matters</Text>
        <Text style={styles.headerSubtitle}>
          Follow these guidelines to ensure safe and enjoyable experiences
        </Text>
      </View>

      {/* Safety Tips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Safety Guidelines</Text>
        {SAFETY_TIPS.map((tip, index) => (
          <View key={index} style={styles.tipCard}>
            <Text style={styles.tipIcon}>{tip.icon}</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDescription}>{tip.description}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Emergency Contacts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        <View style={styles.warningBox}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.warningText}>
            In case of immediate danger, call 911 or local emergency services
          </Text>
        </View>

        {EMERGENCY_CONTACTS.map((contact, index) => (
          <TouchableOpacity
            key={index}
            style={styles.contactCard}
            onPress={() => handleCallEmergency(contact.name, contact.number)}
          >
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactNumber}>{contact.number}</Text>
              <Text style={styles.contactDescription}>{contact.description}</Text>
            </View>
            <Text style={styles.contactArrow}>📞</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Marriott Resources */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Marriott Resources</Text>
        {MARRIOTT_RESOURCES.map((resource, index) => (
          <TouchableOpacity
            key={index}
            style={styles.resourceCard}
            onPress={() => handleOpenResource(resource.title, resource.url)}
          >
            <Text style={styles.resourceTitle}>{resource.title}</Text>
            <Text style={styles.resourceArrow}>→</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Additional Safety Note */}
      <View style={styles.noteBox}>
        <Text style={styles.noteIcon}>💙</Text>
        <Text style={styles.noteText}>
          Our community is built on trust and respect. If you ever feel unsafe or
          encounter concerning behavior, please report it immediately using the
          report feature in the app.
        </Text>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  headerSubtitle: {
    fontSize: 15,
    color: COLORS.white,
    opacity: 0.9,
    lineHeight: 20,
  },
  section: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tipIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  tipDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3CD',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#FFC107',
  },
  warningIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#856404',
    fontWeight: '600',
    lineHeight: 20,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  contactNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  contactDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  contactArrow: {
    fontSize: 24,
    marginLeft: SPACING.sm,
  },
  resourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  resourceTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.primary,
  },
  resourceArrow: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  noteBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
  },
  noteIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    color: '#1565C0',
    lineHeight: 20,
  },
  bottomPadding: {
    height: SPACING.xl,
  },
});
