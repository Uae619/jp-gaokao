// 全局主题 Context — 支持浅色/深色/跟随系统
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';
import { LIGHT, DARK, SHADOW_LIGHT, SHADOW_DARK } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@jp_gaokao/theme_mode';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useSystemColorScheme();
  const [mode, setMode] = useState('system'); // 'light' | 'dark' | 'system'

  // Load saved preference
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then(saved => {
      if (saved) setMode(saved);
    });
  }, []);

  const setThemeMode = useCallback(async (newMode) => {
    setMode(newMode);
    await AsyncStorage.setItem(THEME_KEY, newMode);
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
  const colors = isDark ? DARK : LIGHT;
  const shadows = isDark ? SHADOW_DARK : SHADOW_LIGHT;

  return (
    <ThemeContext.Provider value={{ colors, shadows, isDark, mode, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
