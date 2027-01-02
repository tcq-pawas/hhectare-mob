import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { PageHeader } from '../../components/layout/PageHeader';
import { Field, PrimaryButton, Screen } from '../../components/ui';
import { LineIcon } from '../../components/ui/LineIcon';
import { usePreferences } from '../../context/Preferences';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { AppRoute } from '../../navigation/routes';
import { sendSupportMessage } from '../../services/api/contact';
import { useStyles } from '../../theme/useStyles';
import { colors } from '../../theme';

type Props = { back: () => void; navigate: (route: AppRoute) => void };
export function TradeScreen({
  back,
  navigate,
  buy = false,
}: Props & { buy?: boolean }) {
  const { t } = usePreferences();
  const s = useStyles(base);
  const { isAuthenticated } = useAuth();
  const { role } = useMarketplace();
  const seller = role === 'Seller' || role === 'Agent';
  const ready = !buy && seller;
  return (
    <Screen>
      <PageHeader title={t(buy ? 'Buy' : 'Sell')} onBack={back} />
      <View style={s.panel}>
        <LineIcon name={buy ? 'buy' : 'sell'} size={32} />
        <Text style={s.heading}>
          {t(buy ? 'Find your land' : 'Sell your land')}
        </Text>
        <Text style={s.body}>
          {t(
            buy
              ? 'Switch to a customer account to browse land and contact sellers.'
              : ready
              ? 'Add photos, location and price to reach interested buyers.'
              : isAuthenticated
              ? 'Sign out from Profile and sign in with a partner account to list land.'
              : 'Sign in as a partner or choose Partner with us when creating an account.',
          )}
        </Text>
        <PrimaryButton
          title={t(
            ready
              ? 'Add land'
              : isAuthenticated
              ? 'Profile'
              : 'Login or sign up',
          )}
          onPress={() =>
            navigate(
              ready ? 'AddLand' : isAuthenticated ? 'Profile' : 'UnifiedLogin',
            )
          }
        />
      </View>
      <PrimaryButton
        outline
        title={t('Contact')}
        onPress={() => navigate('Contact')}
      />
    </Screen>
  );
}
export function AgentsScreen({
  back,
  navigate,
  open,
}: Props & { open: (id: string) => void }) {
  const { t } = usePreferences();
  const s = useStyles(base);
  const { properties, propertiesLoading, propertiesError, role } =
    useMarketplace();
  const listings = properties.filter(
    row => row.agent_listing && row.status === 'Active',
  );
  const seller = role === 'Seller' || role === 'Agent';
  return (
    <Screen>
      <PageHeader title={t('Agents')} onBack={back} />
      <Text style={s.heading}>{t('Find a local agent')}</Text>
      <Text style={s.body}>
        {t(
          seller
            ? 'Contact the team for an agent in your area.'
            : listings.length
            ? 'Open a listing to enquire with its agent.'
            : propertiesLoading
            ? 'Checking…'
            : propertiesError
            ? 'Agent listings could not be loaded.'
            : 'No active agent listings yet.',
        )}
      </Text>
      {!seller &&
        listings.map(row => (
          <Pressable
            key={row.id}
            accessibilityRole="button"
            style={s.row}
            onPress={() => open(row.id)}
          >
            <LineIcon name="agents" size={24} />
            <View style={s.copy}>
              <Text style={s.name}>{row.seller}</Text>
              <Text style={s.detail}>
                {row.title} · {row.location}
              </Text>
            </View>
            <LineIcon name="next" />
          </Pressable>
        ))}
      <PrimaryButton
        title={t('Ask about an agent')}
        onPress={() => navigate('Contact')}
      />
    </Screen>
  );
}
export function ContactScreen({ back, navigate }: Props) {
  const { t } = usePreferences();
  const s = useStyles(base);
  const { isAuthenticated } = useAuth();
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>(
    'idle',
  );
  const send = async () => {
    if (state === 'sending' || !message.trim()) return;
    setState('sending');
    try {
      await sendSupportMessage(message.trim());
      setState('sent');
    } catch {
      setState('failed');
    }
  };
  return (
    <Screen>
      <PageHeader title={t('Contact')} onBack={back} />
      <View style={s.panel}>
        <LineIcon name="contact" size={32} />
        <Text style={s.heading}>{t('Contact Hhectare')}</Text>
        {state === 'sent' ? (
          <Text style={s.body}>{t('Your message is in the team inbox.')}</Text>
        ) : !isAuthenticated ? (
          <>
            <Text style={s.body}>
              {t('Sign in to send a message to our team.')}
            </Text>
            <PrimaryButton
              title={t('Login or sign up')}
              onPress={() => navigate('UnifiedLogin')}
            />
          </>
        ) : (
          <>
            <Text style={s.body}>
              {t(
                'Our team can follow up using your registered contact details.',
              )}
            </Text>
            <Field
              multiline
              label={t('Message')}
              placeholder={t('How can we help?')}
              value={message}
              onChangeText={v => {
                if (state !== 'sending') setMessage(v.slice(0, 2000));
              }}
            />
            {state === 'failed' && (
              <Text style={s.error}>
                {t('Check your connection and try again.')}
              </Text>
            )}
            <PrimaryButton
              title={t('Send message')}
              onPress={send}
              disabled={!message.trim()}
              loading={state === 'sending'}
            />
          </>
        )}
      </View>
      <PrimaryButton
        outline
        title={t('Help & support')}
        onPress={() => navigate('Help')}
      />
    </Screen>
  );
}
const base = StyleSheet.create({
  panel: {
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heading: {
    fontSize: 23,
    fontWeight: '700',
    color: colors.text,
    marginVertical: 12,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.textMuted,
    marginBottom: 22,
  },
  row: {
    backgroundColor: colors.surface,
    padding: 16,
    gap: 12,
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 12,
  },
  copy: { flex: 1 },
  name: { color: colors.text, fontWeight: '700', fontSize: 16 },
  detail: { color: colors.textMuted, marginTop: 4 },
  error: { color: colors.error, marginBottom: 10 },
});
