// 鸿蒙 7.0 / 蓝白风格主题 — v2.0
export const LIGHT = {
  primary: '#3B82F6',
  primaryLight: '#93C5FD',
  primaryDark: '#1D4ED8',
  secondary: '#06B6D4',
  accent: '#F59E0B',
  bg: '#F0F4FF',
  surface: 'rgba(255,255,255,0.92)',
  glass: 'rgba(255,255,255,0.65)',
  text: '#1E293B',
  textSecondary: '#64748B',
  textLight: '#94A3B8',
  error: '#EF4444',
  correct: '#10B981',
  warning: '#F59E0B',
  white: '#FFFFFF',
  black: '#0F172A',
  border: '#E2E8F0',
  cardBg: '#FFFFFF',
  headerBg: '#3B82F6',
};

export const DARK = {
  primary: '#60A5FA',
  primaryLight: '#3B82F6',
  primaryDark: '#93C5FD',
  secondary: '#22D3EE',
  accent: '#FBBF24',
  bg: '#0F172A',
  surface: 'rgba(30,41,59,0.92)',
  glass: 'rgba(30,41,59,0.65)',
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textLight: '#64748B',
  error: '#F87171',
  correct: '#34D399',
  warning: '#FBBF24',
  white: '#1E293B',
  black: '#F1F5F9',
  border: '#334155',
  cardBg: '#1E293B',
  headerBg: '#1D4ED8',
};

// Legacy alias — default light
export const COLORS = LIGHT;

export const RADIUS = 24;
export const RADIUS_SM = 16;
export const RADIUS_XS = 12;

export const SHADOW_LIGHT = {
  shadowColor: '#3B82F6',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 4,
};

export const SHADOW_DARK = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.3,
  shadowRadius: 12,
  elevation: 6,
};

// Default to light shadow
export const SHADOW = SHADOW_LIGHT;

export const FONT = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  title: 32,
};
