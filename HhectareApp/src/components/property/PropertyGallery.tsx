import { usePreferences } from '../../context/Preferences';
import { useStyles } from '../../theme/useStyles';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  NativeModules,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Play, ImageOff, RotateCw } from 'lucide-react-native';
import type { Property, PropertyMedia } from '../../types';
import { colors } from '../../theme';

export function galleryItems(property: Pick<Property, 'image' | 'media'>) {
  const items: PropertyMedia[] = [];
  const seen = new Set<string>();
  function add(item: PropertyMedia) {
    if (!item.uri || seen.has(item.uri)) return;
    seen.add(item.uri);
    items.push(item);
  }
  if (property.image) add({ uri: property.image, type: 'image' });
  property.media?.forEach(add);
  return items;
}

async function playVideo(uri: string, t: (key: string) => string) {
  try {
    if (!/^(https?:\/\/|file:\/\/|content:\/\/)/i.test(uri)) throw Error();
    if (
      NativeModules.PropertyVideo &&
      !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i.test(uri)
    ) {
      await NativeModules.PropertyVideo.play(uri);
    } else {
      await Linking.openURL(uri);
    }
  } catch {
    Alert.alert(
      t('Video unavailable'),
      t('Could not open this property video.'),
    );
  }
}

function Slide({ item, width }: { item: PropertyMedia; width: number }) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  return (
    <View style={[styles.slide, { width }]}>
      {item.type === 'video' ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => playVideo(item.uri, t)}
          style={styles.button}
        >
          <Play color="white" size={23} fill="white" />
          <Text style={styles.label}>{t('Play video')}</Text>
        </Pressable>
      ) : status === 'error' ? (
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={() => setStatus('loading')}
        >
          <RotateCw color="white" size={18} />
          <Text style={styles.label}>{t('Photo unavailable · Retry')}</Text>
        </Pressable>
      ) : (
        <>
          <Image
            source={{ uri: item.uri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('error')}
          />
          {status === 'loading' && <ActivityIndicator color="white" />}
        </>
      )}
    </View>
  );
}

export function PropertyGallery({ property }: { property: Property }) {
  const { t } = usePreferences();
  const styles = useStyles(baseStyles);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const items = galleryItems(property);
  const video = items.find(item => item.type === 'video');
  return (
    <View
      style={styles.frame}
      onLayout={event => setWidth(event.nativeEvent.layout.width)}
    >
      {!items.length ? (
        <View style={styles.slide}>
          <ImageOff color="white" size={26} />
          <Text style={styles.label}>{t('No media uploaded')}</Text>
        </View>
      ) : (
        width > 0 && (
          <FlatList
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={items}
            key={width}
            keyExtractor={item => item.uri}
            initialScrollIndex={Math.min(page, items.length - 1)}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            onMomentumScrollEnd={event =>
              setPage(
                Math.max(
                  0,
                  Math.round(event.nativeEvent.contentOffset.x / width),
                ),
              )
            }
            renderItem={({ item }) => <Slide item={item} width={width} />}
          />
        )
      )}
      {items.length > 1 && (
        <View pointerEvents="none" style={styles.count}>
          <Text style={styles.label}>
            {Math.min(page + 1, items.length)} / {items.length}
          </Text>
        </View>
      )}
      {video && items[page]?.type === 'image' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Play property video')}
          style={[styles.button, styles.video]}
          onPress={() => playVideo(video.uri, t)}
        >
          <Play color="white" fill="white" size={15} />
          <Text style={styles.label}>{t('Video')}</Text>
        </Pressable>
      )}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  frame: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  slide: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  button: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: { fontSize: 13, fontWeight: '600', color: 'white' },
  count: {
    position: 'absolute',
    left: 12,
    top: 12,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  video: { position: 'absolute', right: 12, bottom: 12 },
});
