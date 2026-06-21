import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, FlatList, Animated,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { COLORS, RADIUS, RADIUS_SM, SHADOW, FONT } from '../theme';
import grammarBase from '../data/grammar.json';
import grammarN2 from '../data/grammar_n2.json';
import grammarN1 from '../data/grammar_n1.json';
import sentencesN5N3 from '../data/sentences_n5n3.json';

const grammarData = [...grammarBase, ...grammarN2, ...grammarN1, ...sentencesN5N3];

export default function GrammarScreen() {
  const { colors, shadows } = useTheme();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [level, setLevel] = useState('all');

  const filtered = grammarData.filter(g => {
    const matchLevel = level === 'all' || g.level === level;
    const matchQuery = !query ||
      g.grammar_point.includes(query) ||
      (g.cn_name && g.cn_name.includes(query)) ||
      g.meaning.includes(query);
    return matchLevel && matchQuery;
  });

  if (selected) {
    return <GrammarDetail grammar={selected} onBack={() => setSelected(null)} colors={colors} shadows={shadows} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>语法讲解</Text>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="搜索语法点…"
          placeholderTextColor={COLORS.textLight}
          value={query}
          onChangeText={setQuery}
        />
      </View>
      <View style={styles.levelRow}>
        {['all', 'N5', 'N4', 'N3', 'N2', 'N1'].map(l => (
          <TouchableOpacity
            key={l}
            style={[styles.levelBtn, level === l && styles.levelBtnActive]}
            onPress={() => setLevel(l)}
          >
            <Text style={[styles.levelText, level === l && styles.levelTextActive]}>
              {l === 'all' ? '全部' : l}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item, i) => item.grammar_point + i}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => setSelected(item)}
            activeOpacity={0.85}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.grammarPoint}>{item.grammar_point}</Text>
              <Text style={styles.levelBadge}>{item.level}</Text>
            </View>
            {item.cn_name && <Text style={styles.cnName}>{item.cn_name}</Text>}
            <Text style={styles.meaning} numberOfLines={1}>{item.meaning}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>未找到相关语法</Text>}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

function GrammarDetail({ grammar: g, onBack, colors, shadows }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backText}>← 返回列表</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>{g.grammar_point}</Text>
          {g.cn_name && <Text style={styles.detailCnName}>{g.cn_name}</Text>}
          <Text style={styles.detailLevel}>{g.level}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>含义</Text>
          <Text style={styles.sectionContent}>{g.meaning}</Text>
        </View>

        {g.structure && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>接续</Text>
            <Text style={styles.structureText}>{g.structure}</Text>
          </View>
        )}

        {g.explanation && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>详解</Text>
            <Text style={styles.sectionContent}>{g.explanation}</Text>
          </View>
        )}

        {g.examples && g.examples.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>例句</Text>
            {g.examples.map((ex, i) => (
              <View key={i} style={styles.exampleCard}>
                <Text style={styles.exJp}>{ex.jp}</Text>
                <Text style={styles.exCn}>{ex.cn}</Text>
              </View>
            ))}
          </View>
        )}

        {g.mistakes && (
          <View style={[styles.section, styles.warnSection]}>
            <Text style={[styles.sectionTitle, { color: COLORS.error }]}>易错点</Text>
            <Text style={styles.sectionContent}>{g.mistakes}</Text>
          </View>
        )}

        {g.compare_with && g.compare_with.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>对比</Text>
            <Text style={styles.sectionContent}>{g.compare_with.join('、')}</Text>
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
  searchBar: { paddingHorizontal: 16, marginBottom: 8 },
  searchInput: {
    backgroundColor: COLORS.white, borderRadius: RADIUS_SM, paddingHorizontal: 16,
    paddingVertical: 10, fontSize: FONT.md, ...SHADOW,
  },
  levelRow: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12, gap: 8 },
  levelBtn: {
    paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E0E0E0',
  },
  levelBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  levelText: { fontSize: FONT.xs, color: COLORS.textSecondary },
  levelTextActive: { color: COLORS.white },
  card: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginVertical: 4,
    padding: 16, borderRadius: RADIUS_SM, ...SHADOW,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  grammarPoint: { fontSize: FONT.lg, fontWeight: '700', color: COLORS.primary },
  levelBadge: {
    fontSize: FONT.xs, color: COLORS.primary, backgroundColor: 'rgba(108,92,231,0.1)',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
  },
  cnName: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 4 },
  meaning: { fontSize: FONT.sm, color: COLORS.text, marginTop: 4 },
  empty: { textAlign: 'center', color: COLORS.textLight, marginTop: 40, fontSize: FONT.md },
  backBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  backText: { fontSize: FONT.md, color: COLORS.primary, fontWeight: '600' },
  detailCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, padding: 24,
    borderRadius: RADIUS, alignItems: 'center', ...SHADOW,
  },
  detailTitle: { fontSize: FONT.xxl, fontWeight: '700', color: COLORS.primary },
  detailCnName: { fontSize: FONT.md, color: COLORS.textSecondary, marginTop: 4 },
  detailLevel: {
    fontSize: FONT.xs, color: COLORS.primary, backgroundColor: 'rgba(108,92,231,0.1)',
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginTop: 8,
  },
  section: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12,
    padding: 16, borderRadius: RADIUS_SM, ...SHADOW,
  },
  warnSection: { borderLeftWidth: 3, borderLeftColor: COLORS.error },
  sectionTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  sectionContent: { fontSize: FONT.sm, color: COLORS.text, lineHeight: 22 },
  structureText: {
    fontSize: FONT.md, color: COLORS.primary, backgroundColor: 'rgba(108,92,231,0.06)',
    padding: 12, borderRadius: 12, fontWeight: '600',
  },
  exampleCard: {
    backgroundColor: 'rgba(108,92,231,0.04)', padding: 12, borderRadius: 12, marginTop: 8,
  },
  exJp: { fontSize: FONT.md, color: COLORS.text, lineHeight: 24 },
  exCn: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 4 },
});
