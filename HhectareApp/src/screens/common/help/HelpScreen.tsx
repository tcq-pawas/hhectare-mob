import {
  BadgeCheck,
  MapPin,
  MessagesSquare,
  ChevronDown,
  ChevronUp,
  Headphones,
} from 'lucide-react-native';
import { colors } from '../../../theme';
import { usePreferences } from '../../../context/Preferences';
import { useStyles, useForeground } from '../../../theme/useStyles';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppRoute } from '../../../navigation/routes';
import { PrimaryButton, Screen } from '../../../components/ui';
import { PageHeader } from '../../../components/layout/PageHeader';
import { styles as baseStyles } from './HelpScreen.styles';

export function HelpScreen({
  navigate,
  onBack,
}: {
  navigate: (route: AppRoute) => void;
  onBack: () => void;
}) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const [active, setActive] = useState(-1);
  const ink = useForeground();
  const icons = [BadgeCheck, MapPin, MessagesSquare];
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
      <PageHeader title={t('Help & support')} onBack={onBack} />
      <Text style={styles.heading}>{t('Common questions')}</Text>
      {questions.map((question, index) => {
        const expanded = active === index;
        const Icon = icons[index];
        const Chevron = expanded ? ChevronUp : ChevronDown;
        return (
          <Pressable
            key={question}
            onPress={() => setActive(active === index ? -1 : index)}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            style={({ pressed }) => [
              styles.faq,
              expanded && styles.expanded,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.faqRow}>
              <View style={styles.icon}>
                <Icon color={ink(colors.primary)} size={20} strokeWidth={1.8} />
              </View>
              <Text style={styles.faqTitle}>{t(question)}</Text>
              <Chevron color={ink(colors.primary)} size={19} />
            </View>
            {active === index && (
              <Text style={styles.faqAnswer}>{t(answers[index])}</Text>
            )}
          </Pressable>
        );
      })}
      <View style={styles.support}>
        <View style={styles.supportRow}>
          <Headphones size={23} color={ink(colors.primary)} />
          <Text style={styles.supportTitle}>{t('Still need help?')}</Text>
        </View>
        <Text style={styles.body}>
          {t('Send your question to the Hhectare team.')}
        </Text>
        <PrimaryButton
          title={t('Write to support')}
          onPress={() => navigate('Contact')}
        />
      </View>
    </Screen>
  );
}
