import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { ProfileAvatar } from '../../components/ui/ProfileAvatar';
import type { ProfilePhoto } from '../../services/api/auth';
import { colors } from '../../theme';

export function ProfilePhotoPicker({
  photo,
  onChange,
  disabled,
}: {
  photo?: ProfilePhoto;
  onChange: (photo?: ProfilePhoto) => void;
  disabled: boolean;
}) {
  const { t } = usePreferences();
  const s = useStyles(localStyles);
  const choose = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        maxWidth: 768,
        maxHeight: 768,
        quality: 0.8,
        assetRepresentationMode: 'compatible',
      });
      if (result.didCancel) return;
      const asset = result.assets?.[0];
      if (result.errorCode || !asset?.uri) throw Error();
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        Alert.alert(t('Photo too large'), t('Choose a photo under 5 MB.'));
        return;
      }
      onChange({
        uri: asset.uri,
        name: asset.fileName || 'profile.jpg',
        type: asset.type || 'image/jpeg',
      });
    } catch {
      Alert.alert(
        t('Could not open photo'),
        t('Choose another photo or continue without one.'),
      );
    }
  };
  const label = photo ? t('Change photo') : t('Add photo');
  return (
    <View style={s.row}>
      <Pressable
        style={s.select}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={t(label)}
        onPress={choose}
      >
        <View>
          <ProfileAvatar uri={photo?.uri} />
          <View style={s.camera}>
            <Camera color="white" size={14} />
          </View>
        </View>
        <View style={s.copy}>
          <Text style={s.heading}>
            {t('Profile photo')}{' '}
            <Text style={s.optional}>{t('(Optional)')}</Text>
          </Text>
          <Text style={s.action}>{t(label)}</Text>
        </View>
      </Pressable>
      {photo && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Remove photo')}
          disabled={disabled}
          style={s.remove}
          onPress={() => onChange(undefined)}
        >
          <Text style={s.removeLabel}>{t('Remove')}</Text>
        </Pressable>
      )}
    </View>
  );
}
const localStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  select: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
  camera: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    backgroundColor: colors.primary,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  copy: { flex: 1, gap: 5 },
  heading: { fontWeight: '700', fontSize: 14, color: colors.text },
  optional: { fontWeight: '400', fontSize: 12, color: colors.textMuted },
  action: { fontSize: 13, fontWeight: '700', color: colors.primaryLight },
  remove: { paddingVertical: 14, paddingLeft: 8 },
  removeLabel: { fontSize: 13, color: colors.error, fontWeight: '600' },
});
