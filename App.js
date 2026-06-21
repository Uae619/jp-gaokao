import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from './lib/theme-context';

import HomeScreen from './screens/HomeScreen';
import WordScreen from './screens/WordScreen';
import GrammarScreen from './screens/GrammarScreen';
import ExamScreen from './screens/ExamScreen';
import ReadingListScreen from './screens/ReadingListScreen';
import WritingListScreen from './screens/WritingListScreen';
import PlanScreen from './screens/PlanScreen';
import SettingsScreen from './screens/SettingsScreen';
import SpellScreen from './screens/SpellScreen';
import AIChatScreen from './screens/AIChatScreen';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { colors, isDark } = useTheme();
  return (
    <NavigationContainer>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Word" component={WordScreen} />
        <Stack.Screen name="Grammar" component={GrammarScreen} />
        <Stack.Screen name="Exam" component={ExamScreen} />
        <Stack.Screen name="ReadingList" component={ReadingListScreen} />
        <Stack.Screen name="WritingList" component={WritingListScreen} />
        <Stack.Screen name="Plan" component={PlanScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Spell" component={SpellScreen} />
        <Stack.Screen name="AIChat" component={AIChatScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
}
