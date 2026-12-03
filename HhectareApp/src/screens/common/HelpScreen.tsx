import React, { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { colors } from '../../theme';
import { AppRoute } from '../../navigation/routes';
import {
  CategoryChip,
  EmptyState,
  PrimaryButton,
  Screen,
} from '../../components/ui';
import { PageHeader } from '../../components/PageHeader';
import { styles } from './UtilityScreens.styles';

export function HelpScreen({
  navigate,
}: {
  navigate: (route: AppRoute) => void;
}) {
  const [active, setActive] = useState(-1);
  const questions = [
    'How do you verify land listings?',
    'Can I visit a property before buying?',
    'How do enquiries work?',
  ];
  const answers = [
    'Our team reviews ownership information and the property details shared by the seller.',
    'Absolutely. Send an enquiry and coordinate a convenient time to visit.',
    'Enquiries connect you directly with the person listing the land.',
  ];
  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title="A hand when you need it"
        onBack={() => navigate('Profile')}
      />
      <Text style={styles.body}>A little help makes all the difference.</Text>
      {questions.map((question, index) => (
        <Pressable
          key={question}
          onPress={() => setActive(active === index ? -1 : index)}
          style={styles.faq}
        >
          <View style={styles.faqRow}>
            <Text style={styles.faqTitle}>{question}</Text>
            <Text style={styles.faqPlus}>{active === index ? '−' : '+'}</Text>
          </View>
          {active === index && (
            <Text style={styles.faqAnswer}>{answers[index]}</Text>
          )}
        </Pressable>
      ))}
      <PrimaryButton
        title="Write to support"
        tone="gold"
        onPress={() => undefined}
        style={{ marginTop: 18 }}
      />
    </Screen>
  );
}
