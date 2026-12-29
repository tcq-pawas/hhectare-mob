import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { styles } from './BuyerHomeScreen.styles';
import { LineIcon } from '../../../components/ui/LineIcon';

const slides = [
  {
    eyebrow: '01 • VERIFIED PLOTS',
    title: 'Discover, Buy and Sell Land with Confidence.',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1100&auto=format&fit=crop&q=85',
  },
  {
    eyebrow: '02 • CLEAR TITLES',
    title: 'Direct Owner & Road-Access Details.',
    image:
      'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1100&auto=format&fit=crop&q=85',
  },
  {
    eyebrow: '03 • INSTANT ENQUIRY',
    title: 'Save Plots & Connect Anytime.',
    image:
      'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1100&auto=format&fit=crop&q=85',
  },
];

export function HomeCarousel() {
  const { width } = useWindowDimensions();
  const [activeSlide, setActiveSlide] = useState(0);
  return (
    <>
      <View style={styles.carousel}>
        <ScrollView
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={event => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setActiveSlide(Math.min(index, slides.length - 1));
          }}
        >
          {slides.map(slide => (
            <View key={slide.eyebrow} style={[styles.slide, { width }]}>
              <Image source={{ uri: slide.image }} style={styles.slideImage} />
              <View style={styles.slideShade} />
              <View style={styles.slideContent}>
                <Text style={styles.slideEyebrow}>{slide.eyebrow}</Text>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <View style={styles.slideRule} />
                <Text style={styles.slideBrand}>
                  LAND, WITH A LITTLE MORE MEANING
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
      <View style={styles.carouselFooter}>
        <View style={styles.dots}>
          {slides.map((slide, index) => (
            <View
              key={slide.eyebrow}
              style={[styles.dot, activeSlide === index && styles.activeDot]}
            />
          ))}
        </View>
        <View style={styles.scrollCue}>
          <LineIcon
            name="arrowDown"
            size={13}
            color="#064638"
            strokeWidth={1.7}
          />
          <Text style={styles.scrollCueText}>Scroll down to explore</Text>
        </View>
      </View>
    </>
  );
}
