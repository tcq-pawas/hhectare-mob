import { usePreferences } from '../../../context/Preferences';
import { useStyles, useForeground } from '../../../theme/useStyles';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Send } from 'lucide-react-native';
import { colors } from '../../../theme';
import type { Enquiry } from '../../../types';
import {
  ChatReply,
  listReplies,
  postReply,
} from '../../../services/api/marketplace';
import { styles as baseStyles } from './EnquiriesScreen.styles';

function merge(previous: ChatReply[], batch: ChatReply[]) {
  const rows = new Map(previous.map(row => [row.id, row]));
  batch.forEach(row => rows.set(row.id, row));
  return Array.from(rows.values()).sort((a, b) => a.id - b.id);
}

export function EnquiryChat({
  enquiry,
  sellerSide,
  otherName,
  children,
}: React.PropsWithChildren<{
  enquiry: Enquiry;
  sellerSide: boolean;
  otherName: string;
}>) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const s = useStyles(localStyles);
  const ink = useForeground();
  const insets = React.useContext(SafeAreaInsetsContext);
  const [draft, setDraft] = useState('');
  const [replies, setReplies] = useState<ChatReply[]>([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [offline, setOffline] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const follow = useRef(true);
  const pending = useRef(false);
  const attempt = useRef<{ text: string; id: string } | null>(null);
  const id = enquiry.id;
  useEffect(() => {
    let active = true;
    let cursor = 0;
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      try {
        if (AppState.currentState === 'background') return;
        while (active) {
          const batch = await listReplies(id, cursor);
          if (!active) return;
          setOffline(false);
          if (!batch.length) break;
          cursor = batch[batch.length - 1].id;
          setReplies(current => merge(current, batch));
          if (batch.length < 100) break;
        }
      } catch {
        if (active) setOffline(true);
      } finally {
        if (active) timer = setTimeout(load, 4000);
      }
    }
    load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id]);
  async function send() {
    const text = draft.trim();
    if (!text || pending.current) return;
    pending.current = true;
    setSending(true);
    setSendError(false);
    if (attempt.current?.text !== text)
      attempt.current = {
        text,
        id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2),
      };
    try {
      const saved = await postReply(id, text, attempt.current.id);
      follow.current = true;
      setReplies(current => merge(current, [saved]));
      setDraft('');
      attempt.current = null;
    } catch {
      setSendError(true);
    } finally {
      pending.current = false;
      setSending(false);
    }
  }
  const rows: ChatReply[] = [
    {
      id: 0,
      mine: !sellerSide,
      text: enquiry.opening ?? enquiry.preview,
      created_at: enquiry.createdAt ?? '',
    },
    ...replies,
  ];
  const day = (row: ChatReply) =>
    row.created_at
      ? new Date(row.created_at).toLocaleDateString()
      : enquiry.date;
  const disabled = sending || !draft.trim();
  const followLatest = () => {
    if (follow.current) scroll.current?.scrollToEnd({ animated: false });
  };
  return (
    <KeyboardAvoidingView
      style={s.root}
      keyboardVerticalOffset={insets?.top ?? 0}
      behavior="padding"
    >
      <ScrollView
        ref={scroll}
        style={s.root}
        contentContainerStyle={s.history}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={followLatest}
        onLayout={followLatest}
        onScroll={({ nativeEvent: e }) => {
          follow.current =
            e.contentSize.height -
              e.contentOffset.y -
              e.layoutMeasurement.height <
            75;
        }}
        scrollEventThrottle={100}
      >
        {children}
        {rows.map((row, i) => (
          <React.Fragment key={row.id}>
            {(!i || day(rows[i - 1]) !== day(row)) && (
              <View style={styles.timeline}>
                <View style={styles.rule} />
                <Text style={styles.date}>{day(row)}</Text>
                <View style={styles.rule} />
              </View>
            )}
            <View
              style={[styles.message, row.mine && styles.outgoing, s.bubble]}
            >
              <Text style={styles.sender}>
                {row.mine ? t('You') : otherName}
              </Text>
              <Text selectable style={styles.body}>
                {row.text}
              </Text>
              {!!row.created_at && (
                <Text style={s.time}>
                  {new Date(row.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              )}
            </View>
          </React.Fragment>
        ))}
      </ScrollView>
      {(offline || sendError) && (
        <Text accessibilityLiveRegion="polite" style={s.warning}>
          {sendError
            ? t('Could not confirm delivery. Tap send to retry.')
            : t('Unable to refresh messages. Retrying…')}
        </Text>
      )}
      <View style={s.bar}>
        <TextInput
          accessibilityLabel={t('Message')}
          placeholder={t('Type a message…')}
          placeholderTextColor={ink(colors.textMuted)}
          multiline
          maxLength={1200}
          style={s.input}
          value={draft}
          onChangeText={value => {
            setDraft(value);
            setSendError(false);
          }}
          editable={!sending}
          onFocus={() => {
            follow.current = true;
            followLatest();
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Send message')}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={send}
          style={({ pressed }) => [
            s.send,
            disabled && s.inactive,
            pressed && s.pressed,
          ]}
        >
          {sending ? (
            <ActivityIndicator color={ink(colors.primary)} />
          ) : (
            <Send
              size={21}
              color={ink(disabled ? colors.primaryLight : '#fff')}
            />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  root: { flex: 1 },
  history: { paddingBottom: 12 },
  bubble: { marginBottom: 10, paddingVertical: 12 },
  time: { fontSize: 10, color: '#576D61', marginTop: 5, alignSelf: 'flex-end' },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 112,
    color: colors.text,
    backgroundColor: '#fff',
    borderRadius: 23,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 17,
    paddingVertical: 12,
    fontSize: 15,
    textAlignVertical: 'center',
  },
  send: {
    height: 48,
    width: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  inactive: { backgroundColor: '#DBE7DF' },
  pressed: { opacity: 0.75 },
  warning: { color: colors.error, fontSize: 12, marginVertical: 6 },
});
