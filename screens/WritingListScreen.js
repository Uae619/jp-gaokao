import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { COLORS, RADIUS, RADIUS_SM, SHADOW, FONT } from '../theme';
import writingData from '../data/writing_topics.json';

export default function WritingListScreen() {
  const { colors, shadows } = useTheme();
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('all');

  const categories = ['all', ...new Set(writingData.map(w => w.category))];
  const filtered = category === 'all'
    ? writingData
    : writingData.filter(w => w.category === category);

  if (selected) {
    return <WritingDetail topic={selected} onBack={() => setSelected(null)} colors={colors} shadows={shadows} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>作文训练</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
        {categories.map(c => (
          <TouchableOpacity
            key={c}
            style={[styles.catBtn, category === c && styles.catBtnActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={[styles.catText, category === c && styles.catTextActive]}>
              {c === 'all' ? '全部' : c}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.85}>
            <Text style={styles.cardTitle}>{item.topic}</Text>
            <View style={styles.cardMeta}>
              <Text style={styles.metaText}>{item.category}</Text>
              <Text style={styles.metaText}>·</Text>
              <Text style={styles.metaText}>{item.difficulty}</Text>
            </View>
            <Text style={styles.cardReq} numberOfLines={1}>
              {(item.requirements || []).join(' · ')}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

function WritingDetail({ topic, onBack, colors, shadows }) {
  const [showSample, setShowSample] = useState(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backText}>← 返回列表</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>{topic.topic}</Text>
          <Text style={styles.detailMeta}>{topic.category} · {topic.difficulty}</Text>
          <View style={styles.reqBox}>
            <Text style={styles.reqTitle}>要求：</Text>
            {(topic.requirements || []).map((r, i) => (
              <Text key={i} style={styles.reqItem}>· {r}</Text>
            ))}
          </View>
        </View>

        {topic.useful_expressions && topic.useful_expressions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>实用表达</Text>
            {topic.useful_expressions.map((e, i) => (
              <Text key={i} style={styles.exprItem}>
                <Text style={{ color: COLORS.primary, fontWeight: '600' }}>{e.jp}</Text>
                {'  '}({e.cn})
              </Text>
            ))}
          </View>
        )}

        {topic.grammar_points && topic.grammar_points.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>用到的语法点</Text>
            <View style={styles.tagRow}>
              {topic.grammar_points.map((g, i) => (
                <View key={i} style={styles.tag}>
                  <Text style={styles.tagText}>{g}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.sampleToggle}
          onPress={() => setShowSample(!showSample)}
        >
          <Text style={styles.sampleToggleText}>
            {showSample ? '收起范文' : '查看范文'}
          </Text>
        </TouchableOpacity>

        {showSample && (
          <View style={styles.sampleCard}>
            <Text style={styles.sampleTitle}>范文</Text>
            <Text style={styles.sampleText}>{topic.sample}</Text>
            {topic.sample_cn && (
              <Text style={styles.sampleCn}>{topic.sample_cn}</Text>
            )}
          </View>
        )}

        {topic.common_mistakes && topic.common_mistakes.length > 0 && (
          <View style={[styles.section, styles.warnSection]}>
            <Text style={[styles.sectionTitle, { color: COLORS.error }]}>常见错误</Text>
            {topic.common_mistakes.map((m, i) => (
              <Text key={i} style={styles.mistakeItem}>· {m}</Text>
            ))}
          </View>
        )}

        {topic.scoring_guide && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>评分标准</Text>
            {Object.entries(topic.scoring_guide).map(([k, v]) => (
              <Text key={k} style={styles.scoreItem}>{v}</Text>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingTop: 50 },
  title: { fontSize: FONT.xl, fontWeight: '700', color: COLORS.text, paddingHorizontal: 16, marginBottom: 12 },
  catScroll: { paddingHorizontal: 12, marginBottom: 8, maxHeight: 40 },
  catBtn: {
    paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20,
    backgroundColor: COLORS.white, marginHorizontal: 4,
    borderWidth: 1, borderColor: '#E0E0E0',
  },
  catBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: FONT.xs, color: COLORS.textSecondary },
  catTextActive: { color: COLORS.white },
  card: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginVertical: 4,
    padding: 16, borderRadius: RADIUS_SM, ...SHADOW,
  },
  cardTitle: { fontSize: FONT.md, fontWeight: '600', color: COLORS.text },
  cardMeta: { flexDirection: 'row', gap: 6, marginTop: 6 },
  metaText: { fontSize: FONT.xs, color: COLORS.textSecondary },
  cardReq: { fontSize: FONT.xs, color: COLORS.textLight, marginTop: 6 },
  backBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  backText: { fontSize: FONT.md, color: COLORS.primary, fontWeight: '600' },
  detailCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, padding: 20,
    borderRadius: RADIUS, ...SHADOW,
  },
  detailTitle: { fontSize: FONT.xl, fontWeight: '700', color: COLORS.text },
  detailMeta: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 4 },
  reqBox: { marginTop: 12, backgroundColor: 'rgba(108,92,231,0.04)', padding: 12, borderRadius: 12 },
  reqTitle: { fontSize: FONT.sm, fontWeight: '600', color: COLORS.text, marginBottom: 4 },
  reqItem: { fontSize: FONT.sm, color: COLORS.text, lineHeight: 22 },
  section: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12, padding: 16,
    borderRadius: RADIUS_SM, ...SHADOW,
  },
  warnSection: { borderLeftWidth: 3, borderLeftColor: COLORS.error },
  sectionTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  exprItem: { fontSize: FONT.sm, color: COLORS.text, lineHeight: 24 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: 'rgba(108,92,231,0.1)', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 12,
  },
  tagText: { fontSize: FONT.xs, color: COLORS.primary },
  sampleToggle: {
    marginHorizontal: 16, marginTop: 12, padding: 14,
    backgroundColor: COLORS.primary, borderRadius: RADIUS_SM, alignItems: 'center',
  },
  sampleToggleText: { fontSize: FONT.md, fontWeight: '600', color: COLORS.white },
  sampleCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12, padding: 20,
    borderRadius: RADIUS_SM, ...SHADOW,
  },
  sampleTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  sampleText: { fontSize: FONT.md, lineHeight: 28, color: COLORS.text },
  sampleCn: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 12, lineHeight: 22 },
  mistakeItem: { fontSize: FONT.sm, color: COLORS.text, lineHeight: 22 },
  scoreItem: { fontSize: FONT.sm, color: COLORS.textSecondary, lineHeight: 22, marginTop: 4 },
});
