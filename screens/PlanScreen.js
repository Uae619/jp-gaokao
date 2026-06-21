import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { COLORS, RADIUS, RADIUS_SM, SHADOW, FONT } from '../theme';

const EBBINGHAUS = [0, 1, 2, 4, 7, 15, 30, 90, 180];

function generatePlan(days, targetLevel, dailyMinutes) {
  const phases = [];
  if (days >= 7) {
    phases.push({
      phase: 1, days: '第1-7天', focus: 'N5基础词汇和基本语法',
      goal: '掌握基本问候、数字、时间、动词ます形',
      daily: `15个新词 + 3个语法点 + ${Math.round(dailyMinutes * 0.25)}分钟练习`,
    });
  }
  if (days >= 30) {
    phases.push({
      phase: 2, days: '第8-21天', focus: 'N4进阶语法和阅读入门',
      goal: '掌握て形・た形・ない形，能读懂200字短文',
      daily: `10个新词 + 2个语法点 + 1篇阅读`,
    });
    phases.push({
      phase: 3, days: '第22-30天', focus: 'N3高考核心语法和完形填空',
      goal: '掌握使役・被动・敬语，完形正确率60%+',
      daily: `8个新词 + 2个语法点 + 15道练习题`,
    });
  }
  if (days >= 90) {
    phases.push({
      phase: 4, days: '第31-60天', focus: '高考真题训练 + 听力强化',
      goal: '真题正确率70%+',
      daily: `8个新词 + 1个语法点 + 1套真题`,
    });
    phases.push({
      phase: 5, days: '第61-90天', focus: '冲刺模拟 + 作文训练',
      goal: '模拟卷130+，作文25+',
      daily: `复习 + 1套模拟卷 + 1篇作文`,
    });
  }
  const dailyWords = days <= 7 ? 15 : days <= 30 ? 10 : 8;
  const dailyGrammar = days <= 7 ? 3 : days <= 30 ? 2 : 1;
  return {
    days, targetLevel, dailyMinutes, phases,
    totalWords: dailyWords * Math.floor(days * 0.75),
    totalGrammar: dailyGrammar * Math.floor(days * 0.8),
    reviewMethod: '艾宾浩斯遗忘曲线',
    intervals: EBBINGHAUS.map(d => `第${d}天`).join(' → '),
  };
}

export default function PlanScreen() {
  const { colors, shadows } = useTheme();
  const [plan, setPlan] = useState(null);
  const [selectedDays, setSelectedDays] = useState(30);

  const createPlan = (days) => {
    setSelectedDays(days);
    setPlan(generatePlan(days, 'N3', days <= 7 ? 60 : days <= 30 ? 60 : 90));
  };

  if (plan) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => setPlan(null)} style={styles.backBtn}>
          <Text style={styles.backText}>← 返回</Text>
        </TouchableOpacity>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.heroCard}>
            <Text style={styles.heroTitle}>{plan.days}天学习计划</Text>
            <Text style={styles.heroSub}>目标：{plan.targetLevel} · 每日{plan.dailyMinutes}分钟</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statVal}>{plan.totalWords}</Text>
                <Text style={styles.statLabel}>预计新词</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statVal}>{plan.totalGrammar}</Text>
                <Text style={styles.statLabel}>语法点</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statVal}>{plan.days}</Text>
                <Text style={styles.statLabel}>天</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>复习方法</Text>
            <Text style={styles.sectionContent}>{plan.reviewMethod}</Text>
            <Text style={styles.intervals}>{plan.intervals}</Text>
          </View>

          {plan.phases.map((p, i) => (
            <View key={i} style={styles.phaseCard}>
              <View style={styles.phaseHeader}>
                <Text style={styles.phaseNum}>阶段 {p.phase}</Text>
                <Text style={styles.phaseDays}>{p.days}</Text>
              </View>
              <Text style={styles.phaseFocus}>{p.focus}</Text>
              <Text style={styles.phaseGoal}>{p.goal}</Text>
              <Text style={styles.phaseDaily}>每日：{p.daily}</Text>
            </View>
          ))}

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>学习计划</Text>
      <Text style={styles.subtitle}>选择学习周期，生成专属计划</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {[
          { days: 7, label: '7天速成', desc: 'N5基础入门，每天60分钟' },
          { days: 30, label: '30天系统', desc: 'N5→N3系统学习，每天60分钟' },
          { days: 90, label: '90天冲刺', desc: '全面备考高考日语，每天90分钟' },
        ].map(opt => (
          <TouchableOpacity
            key={opt.days}
            style={styles.planCard}
            onPress={() => createPlan(opt.days)}
            activeOpacity={0.85}
          >
            <View style={styles.planInfo}>
              <Text style={styles.planLabel}>{opt.label}</Text>
              <Text style={styles.planDesc}>{opt.desc}</Text>
            </View>
            <Text style={styles.planArrow}>→</Text>
          </TouchableOpacity>
        ))}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>艾宾浩斯复习节奏</Text>
          <Text style={styles.sectionContent}>
            根据遗忘曲线，在最佳时间点复习已学内容：
          </Text>
          <View style={styles.intervalRow}>
            {EBBINGHAUS.slice(1).map((d, i) => (
              <View key={i} style={styles.intervalChip}>
                <Text style={styles.intervalText}>第{d}天</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingTop: 50 },
  title: { fontSize: FONT.xl, fontWeight: '700', color: COLORS.text, paddingHorizontal: 16 },
  subtitle: { fontSize: FONT.sm, color: COLORS.textSecondary, paddingHorizontal: 16, marginTop: 4, marginBottom: 16 },
  backBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  backText: { fontSize: FONT.md, color: COLORS.primary, fontWeight: '600' },
  planCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, marginHorizontal: 16, marginVertical: 6,
    padding: 20, borderRadius: RADIUS, ...SHADOW,
  },
  planIcon: { fontSize: 36, marginRight: 16 },
  planInfo: { flex: 1 },
  planLabel: { fontSize: FONT.lg, fontWeight: '700', color: COLORS.text },
  planDesc: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 4 },
  planArrow: { fontSize: FONT.xl, color: COLORS.primary, fontWeight: '300' },
  heroCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, padding: 24,
    borderRadius: RADIUS, alignItems: 'center', ...SHADOW,
  },
  heroTitle: { fontSize: FONT.xxl, fontWeight: '700', color: COLORS.primary },
  heroSub: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', marginTop: 20, gap: 30 },
  statItem: { alignItems: 'center' },
  statVal: { fontSize: FONT.xl, fontWeight: '700', color: COLORS.text },
  statLabel: { fontSize: FONT.xs, color: COLORS.textSecondary, marginTop: 4 },
  phaseCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12, padding: 16,
    borderRadius: RADIUS_SM, ...SHADOW,
  },
  phaseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  phaseNum: { fontSize: FONT.md, fontWeight: '700', color: COLORS.primary },
  phaseDays: { fontSize: FONT.xs, color: COLORS.textSecondary },
  phaseFocus: { fontSize: FONT.md, fontWeight: '600', color: COLORS.text, marginTop: 8 },
  phaseGoal: { fontSize: FONT.sm, color: COLORS.text, marginTop: 6 },
  phaseDaily: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 4 },
  section: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 16, padding: 16,
    borderRadius: RADIUS_SM, ...SHADOW,
  },
  sectionTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  sectionContent: { fontSize: FONT.sm, color: COLORS.text, lineHeight: 22 },
  intervals: { fontSize: FONT.xs, color: COLORS.primary, marginTop: 8, lineHeight: 20 },
  intervalRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  intervalChip: {
    backgroundColor: 'rgba(108,92,231,0.1)', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 12,
  },
  intervalText: { fontSize: FONT.xs, color: COLORS.primary },
});
