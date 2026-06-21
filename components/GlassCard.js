import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SHADOW } from '../theme';

export default function GlassCard({ children, style, variant = 'default' }) {
  const bg = variant === 'glass' ? COLORS.glass : COLORS.surface;
  return (
    <View style={[styles.card, { backgroundColor: bg }, SHADOW, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
  },
});
