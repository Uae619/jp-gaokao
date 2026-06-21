import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, StatusBar, Animated,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { RADIUS, RADIUS_SM, FONT } from '../theme';
import GlassCard from '../components/GlassCard';
import { useFocusEffect } from '@react-navigation/native';
import { getFullStats, updateStudyStreak } from '../storage';
import wordCounts from '../data/word_counts.json';

const { width } = Dimensions.get('window');
const CARD_W = (width - 48) / 2;

export default function HomeScreen({ navigation }) {
  const { colors, shadows } = useTheme();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));
  const [stats, setStats] = useState(null);

  const totalWords = wordCounts.total;
  const totalGrammar = wordCounts.grammar + wordCounts.grammar_n2 + wordCounts.grammar_n1 + wordCounts.sentences;

  useFocusEffect(
    useCallback(() => {
      loadStats();
      updateStudyStreak();
    }, [])
  );

  const loadStats = async () => {
    const s = await getFullStats();
    setStats(s);
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const learnedWords = stats?.learnedWords || 0;
  const streak = stats?.streak || 0;
  const accuracy = stats?.accuracy || 0;
  const todayWords = stats?.todayWords || 0;

  const cards = [
    { title: '单词学习', sub: `已学 ${learnedWords}/${totalWords}`, screen: 'Word' },
    { title: '单词拼写', sub: '看中文写日语', screen: 'Spell' },
    { title: '语法讲解', sub: `${totalGrammar} 个语法点`, screen: 'Grammar' },
    { title: '题库系统', sub: `正确率 ${accuracy}%`, screen: 'Exam' },
    { title: '阅读理解', sub: 'NHK Easy + 真题', screen: 'ReadingList' },
    { title: '作文训练', sub: '范文 + 评分', screen: 'WritingList' },
    { title: 'AI 助手', sub: '智能学习辅助', screen: 'AIChat' },
    { title: '学习计划', sub: '艾宾浩斯复习', screen: 'Plan' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.settingsIcon}>设置</Text>
          </TouchableOpacity>
          <Animated.View style={[styles.headerContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={styles.title}>高考日语</Text>
            <Text style={styles.subtitle}>Japanese Gaokao Learning</Text>
          </Animated.View>
        </View>

        {/* Stats Card */}
        <GlassCard style={styles.statsCard}>
          <View style={styles.statsRow}>
            <StatItem value={streak} label="连续天数" color={colors} />
            <StatItem value={todayWords} label="今日单词" color={colors} />
            <StatItem value={`${accuracy}%`} label="正确率" color={colors} />
          </View>
          <View style={[styles.progressWrap, { backgroundColor: colors.primaryLight + '30' }]}>
            <View style={[styles.progressBar, { backgroundColor: colors.primary, width: `${Math.min(100, (learnedWords / totalWords) * 100)}%` }]} />
          </View>
          <Text style={[styles.progressText, { color: colors.textSecondary }]}>
            已掌握 {learnedWords} / {totalWords} 个单词
          </Text>
        </GlassCard>

        {/* Grid Cards */}
        <View style={styles.grid}>
          {cards.map((c, i) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(c.screen)}
              style={[styles.gridCard, { backgroundColor: colors.cardBg }, shadows]}
            >
              <Text style={[styles.gridTitle, { color: colors.text }]}>{c.title}</Text>
              <Text style={[styles.gridSub, { color: colors.textSecondary }]}>{c.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function StatItem({ value, label, color }) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color: color.primary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: color.textSecondary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 60, paddingBottom: 30, paddingHorizontal: 20,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  settingsBtn: { position: 'absolute', right: 20, top: 55, zIndex: 10 },
  settingsIcon: { fontSize: FONT.sm, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  headerContent: { marginTop: 10 },
  title: { fontSize: FONT.xxl, fontWeight: '700', color: '#FFFFFF' },
  subtitle: { fontSize: FONT.sm, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  statsCard: { marginTop: -20, zIndex: 2 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: FONT.xl, fontWeight: '700' },
  statLabel: { fontSize: FONT.xs, marginTop: 4 },
  progressWrap: { marginTop: 16, height: 8, borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', borderRadius: 4 },
  progressText: { fontSize: FONT.xs, textAlign: 'center', marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, marginTop: 8 },
  gridCard: { width: CARD_W, margin: 6, borderRadius: RADIUS, padding: 18, alignItems: 'flex-start' },
  gridTitle: { fontSize: FONT.md, fontWeight: '600' },
  gridSub: { fontSize: FONT.xs, marginTop: 4 },
});
