import React from 'react';
import { View } from 'react-native';

export type LineIconName = 'search' | 'sliders' | 'login' | 'bell';

export function LineIcon({
  name,
  size = 18,
  color = '#0F3D2E',
  strokeWidth = 1.8,
}: {
  name: LineIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const unit = size / 24;
  const u = (value: number) => value * unit;
  const line = (left: number, top: number, width: number, rotate = 0) => ({
    position: 'absolute' as const,
    left: u(left),
    top: u(top),
    width: u(width),
    height: Math.max(1, u(strokeWidth)),
    borderRadius: u(strokeWidth),
    backgroundColor: color,
    transform: [{ rotate: `${rotate}deg` }],
  });
  const circle = (
    left: number,
    top: number,
    diameter: number,
    fill = 'transparent',
  ) => ({
    position: 'absolute' as const,
    left: u(left),
    top: u(top),
    width: u(diameter),
    height: u(diameter),
    borderRadius: u(diameter / 2),
    borderWidth: Math.max(1, u(strokeWidth)),
    borderColor: color,
    backgroundColor: fill,
  });

  return (
    <View style={{ width: size, height: size }}>
      {name === 'search' && (
        <>
          <View style={circle(3, 3, 14)} />
          <View style={line(15, 15, 7, 45)} />
        </>
      )}
      {name === 'sliders' && (
        <>
          {[6, 12, 18].map(y => (
            <View key={`track-${y}`} style={line(3, y, 18)} />
          ))}
          <View style={circle(8, 4, 4, color === '#fff' ? '#0F3D2E' : '#fff')} />
          <View style={circle(14, 10, 4, color === '#fff' ? '#0F3D2E' : '#fff')} />
          <View style={circle(6, 16, 4, color === '#fff' ? '#0F3D2E' : '#fff')} />
        </>
      )}
      {name === 'login' && (
        <>
          <View
            style={{
              position: 'absolute',
              left: u(12),
              top: u(3),
              width: u(9),
              height: u(18),
              borderWidth: Math.max(1, u(strokeWidth)),
              borderLeftWidth: 0,
              borderColor: color,
              borderTopRightRadius: u(2),
              borderBottomRightRadius: u(2),
            }}
          />
          <View style={line(2, 11, 13)} />
          <View style={line(10, 7, 7, 45)} />
          <View style={line(10, 16, 7, -45)} />
        </>
      )}
      {name === 'bell' && (
        <>
          <View
            style={{
              position: 'absolute',
              left: u(5),
              top: u(4),
              width: u(14),
              height: u(14),
              borderWidth: Math.max(1, u(strokeWidth)),
              borderColor: color,
              borderTopLeftRadius: u(8),
              borderTopRightRadius: u(8),
              borderBottomLeftRadius: u(4),
              borderBottomRightRadius: u(4),
            }}
          />
          <View style={line(4, 18, 16)} />
          <View style={line(11, 2, 2, 0)} />
          <View
            style={{
              position: 'absolute',
              left: u(10),
              top: u(20),
              width: u(4),
              height: u(2),
              borderRadius: u(2),
              backgroundColor: color,
            }}
          />
        </>
      )}
    </View>
  );
}
