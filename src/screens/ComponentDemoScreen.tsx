import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import {
  Button,
  Card,
  Input,
  Chip,
  Avatar,
  Badge,
  LoadingSpinner,
  EmptyState,
} from '../components';
import { COLORS } from '../constants/theme';

/**
 * Component Demo Screen
 *
 * Showcases all reusable components with different variants and states
 * Useful for development and testing
 */
export default function ComponentDemoScreen() {
  const [inputValue, setInputValue] = useState('');
  const [selectedChips, setSelectedChips] = useState<string[]>([]);

  const toggleChip = (id: string) => {
    setSelectedChips((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Buttons */}
        <Section title="Buttons">
          <Button title="Primary Button" onPress={() => {}} />
          <Button title="Secondary" onPress={() => {}} variant="secondary" />
          <Button title="Outline" onPress={() => {}} variant="outline" />
          <Button title="Ghost" onPress={() => {}} variant="ghost" />
          <Button title="Disabled" onPress={() => {}} disabled />
          <Button title="Loading" onPress={() => {}} loading />
          <Button title="Small" onPress={() => {}} size="small" />
          <Button title="Large" onPress={() => {}} size="large" />
          <Button title="With Icon" onPress={() => {}} icon="🚀" />
        </Section>

        {/* Cards */}
        <Section title="Cards">
          <Card>
            <Text>Default Card</Text>
          </Card>
          <Card padding="small">
            <Text>Small Padding</Text>
          </Card>
          <Card padding="large">
            <Text>Large Padding</Text>
          </Card>
          <Card elevation="high">
            <Text>High Elevation</Text>
          </Card>
          <Card onPress={() => alert('Card pressed!')}>
            <Text>Pressable Card</Text>
          </Card>
        </Section>

        {/* Inputs */}
        <Section title="Inputs">
          <Input
            label="Name"
            placeholder="Enter your name"
            value={inputValue}
            onChangeText={setInputValue}
          />
          <Input
            label="Email"
            placeholder="email@example.com"
            keyboardType="email-address"
            leftIcon={<Text>📧</Text>}
          />
          <Input
            label="Password"
            placeholder="••••••••"
            secureTextEntry
            rightIcon={<Text>👁️</Text>}
          />
          <Input
            label="Error State"
            placeholder="Invalid input"
            error="This field is required"
          />
          <Input
            label="With Helper"
            placeholder="Enter text"
            helperText="This is helper text"
          />
          <Input
            label="Multiline"
            placeholder="Enter multiple lines"
            multiline
            numberOfLines={4}
          />
        </Section>

        {/* Chips */}
        <Section title="Chips">
          <View style={styles.row}>
            <Chip label="Default" />
            <Chip label="Primary" variant="primary" />
            <Chip label="Success" variant="success" />
            <Chip label="Warning" variant="warning" />
            <Chip label="Error" variant="error" />
          </View>
          <View style={styles.row}>
            <Chip label="Small" size="small" />
            <Chip label="Medium" size="medium" />
            <Chip label="Large" size="large" />
          </View>
          <View style={styles.row}>
            <Chip
              label="Chip 1"
              selected={selectedChips.includes('1')}
              onPress={() => toggleChip('1')}
            />
            <Chip
              label="Chip 2"
              selected={selectedChips.includes('2')}
              onPress={() => toggleChip('2')}
            />
            <Chip
              label="Chip 3"
              selected={selectedChips.includes('3')}
              onPress={() => toggleChip('3')}
            />
          </View>
          <View style={styles.row}>
            <Chip label="With Icon" leftIcon={<Text>🎨</Text>} />
            <Chip
              label="Removable"
              onRemove={() => alert('Removed!')}
            />
          </View>
        </Section>

        {/* Avatars */}
        <Section title="Avatars">
          <View style={styles.row}>
            <Avatar name="John Doe" size="small" />
            <Avatar name="Jane Smith" size="medium" />
            <Avatar name="Bob Johnson" size="large" />
            <Avatar name="Alice Williams" size="xlarge" />
          </View>
          <View style={styles.row}>
            <Avatar name="Online User" showOnlineIndicator />
            <Avatar
              name="Custom BG"
              backgroundColor={COLORS.success}
            />
          </View>
        </Section>

        {/* Badges */}
        <Section title="Badges">
          <View style={styles.row}>
            <Badge count={5}>
              <View style={styles.badgeContainer}>
                <Text>📬</Text>
              </View>
            </Badge>
            <Badge count={99}>
              <View style={styles.badgeContainer}>
                <Text>🔔</Text>
              </View>
            </Badge>
            <Badge count={150} max={99}>
              <View style={styles.badgeContainer}>
                <Text>💬</Text>
              </View>
            </Badge>
          </View>
          <View style={styles.row}>
            <Badge count={1} variant="success">
              <View style={styles.badgeContainer}>
                <Text>✅</Text>
              </View>
            </Badge>
            <Badge count={3} variant="warning">
              <View style={styles.badgeContainer}>
                <Text>⚠️</Text>
              </View>
            </Badge>
            <Badge count={2} variant="error">
              <View style={styles.badgeContainer}>
                <Text>❌</Text>
              </View>
            </Badge>
          </View>
          <View style={styles.row}>
            <Badge dot variant="error" position="top-right">
              <View style={styles.badgeContainer}>
                <Text>🔴</Text>
              </View>
            </Badge>
          </View>
        </Section>

        {/* Loading Spinners */}
        <Section title="Loading Spinners">
          <LoadingSpinner size="small" />
          <LoadingSpinner size="medium" />
          <LoadingSpinner size="large" />
          <LoadingSpinner text="Loading..." />
        </Section>

        {/* Empty State */}
        <Section title="Empty State">
          <EmptyState
            icon="📭"
            title="No messages yet"
            description="Start a conversation with someone"
            actionLabel="New Message"
            onAction={() => alert('Action pressed!')}
          />
        </Section>
      </View>
    </ScrollView>
  );
}

// Helper component for sections
interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  sectionContent: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  badgeContainer: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
