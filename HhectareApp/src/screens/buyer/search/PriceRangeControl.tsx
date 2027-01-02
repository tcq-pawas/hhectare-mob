import { usePreferences } from '../../../context/Preferences';
import { useStyles } from '../../../theme/useStyles';
import React, { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../../../theme';
import { PRICE_LIMIT, PriceRange, slidePrice } from './priceRange';

type Side = keyof PriceRange;
const inset = 14;
// Reserve one thumb width so equal prices still leave two distinct drag targets.
const separation = 22;
function label(value: number | null, t: (key: string) => string) {
  if (value === null) return t('2 Cr+');
  if (value && value % 10_000_000 === 0)
    return value / 10_000_000 + ' ' + t('Cr');
  if (value && value % 100_000 === 0) return value / 100_000 + ' ' + t('L');
  return value.toLocaleString('en-IN');
}

export function PriceRangeControl({
  range,
  onChange,
}: {
  range: PriceRange;
  onChange: (next: PriceRange) => void;
}) {
  const { t } = usePreferences();
  const s = useStyles(localStyles);
  const [width, setWidth] = useState(0);
  const [focused, setFocused] = useState<Side | null>(null);
  const active = useRef<Side | null>(null);
  const moved = useRef(false);
  const length = Math.max(1, width - 2 * inset - separation);
  const position = (value: number | null) =>
    inset + Math.min(1, (value ?? PRICE_LIMIT) / PRICE_LIMIT) * length;
  const left = position(range.min),
    right = position(range.max) + separation;
  const invalid = range.max !== null && range.min > range.max;

  function field(side: Side) {
    const value = range[side];
    return (
      <View style={[s.field, focused === side && s.focus]}>
        <Text style={s.currency}>₹</Text>
        <TextInput
          accessibilityLabel={
            side === 'min'
              ? t('Minimum price in rupees')
              : t('Maximum price in rupees')
          }
          style={s.amount}
          keyboardType="number-pad"
          selectTextOnFocus
          placeholder={side === 'min' ? '0' : t('No limit')}
          onFocus={() => setFocused(side)}
          onBlur={() => setFocused(null)}
          value={
            focused === side
              ? value === null || (side === 'min' && value === 0)
                ? ''
                : String(value)
              : label(value, t)
          }
          onChangeText={text => {
            const digits = text.replace(/[^0-9]/g, '').slice(0, 12);
            onChange({
              ...range,
              [side]: !digits && side === 'max' ? null : Number(digits),
            });
          }}
        />
      </View>
    );
  }
  function move(x: number) {
    const side = active.current;
    if (!side) return;
    const start = inset + (side === 'max' ? separation : 0);
    onChange(slidePrice(range, side, (x - start) / length));
  }
  return (
    <>
      <View style={s.fields}>
        {field('min')}
        <Text style={s.dash}>—</Text>
        {field('max')}
      </View>
      {invalid && (
        <Text style={s.error}>
          {t('Minimum price cannot exceed maximum price.')}
        </Text>
      )}
      <View
        style={s.slider}
        onLayout={e => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => width > 0}
        onResponderTerminationRequest={() => false}
        onResponderGrant={e => {
          moved.current = false;
          Keyboard.dismiss();
          const x = e.nativeEvent.locationX;
          active.current = x < (left + right) / 2 ? 'min' : 'max';
          if (Math.min(Math.abs(x - left), Math.abs(x - right)) > 12) move(x);
        }}
        onResponderMove={e => {
          moved.current = true;
          move(e.nativeEvent.locationX);
        }}
        onResponderRelease={e => {
          if (moved.current) move(e.nativeEvent.locationX);
          active.current = null;
        }}
        onResponderTerminate={() => {
          active.current = null;
        }}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={s.track} />
          <View
            style={[
              s.track,
              s.fill,
              { left, width: Math.max(0, right - left) },
            ]}
          />
          {[left, right].map((x, index) => (
            <View key={index} style={[s.thumb, { left: x - 10 }]} />
          ))}
        </View>
      </View>
    </>
  );
}

const localStyles = StyleSheet.create({
  fields: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 46,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: '#fff',
    borderColor: colors.border,
    borderWidth: 1,
  },
  focus: { borderColor: colors.primaryLight },
  currency: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  amount: {
    flex: 1,
    padding: 0,
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    height: 44,
  },
  dash: { color: colors.textMuted },
  slider: { height: 50, marginVertical: 2 },
  track: {
    position: 'absolute',
    top: 23,
    left: inset,
    right: inset,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#D8DED8',
  },
  fill: { right: undefined, backgroundColor: colors.primaryLight },
  thumb: {
    position: 'absolute',
    top: 15,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    backgroundColor: '#fff',
  },
  error: { color: colors.error, fontSize: 12, marginTop: 6 },
});
