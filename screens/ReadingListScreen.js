import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { COLORS, RADIUS, RADIUS_SM, SHADOW, FONT } from '../theme';
import readingsData from '../data/readings.json';

export default function ReadingListScreen({ navigation }) {
  const { colors, shadows } = useTheme();
  const [selected, setSelected] = useState(null);
  const [level, setLevel] = useState('all');

  const filtered = level === 'all'
    ? readingsData
    : readingsData.filter(r => r.level === level);

  if (selected) {
    return <ReadingDetail article={selected} onBack={() => setSelected(null)} colors={colors} shadows={shadows} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>阅读理解</Text>
      <View style={styles.levelRow}>
        {['all', 'N5', 'N4', 'N3'].map(l => (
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
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.85}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <View style={styles.cardMeta}>
              <Text style={styles.metaText}>{item.source}</Text>
              <Text style={styles.metaText}>·</Text>
              <Text style={styles.metaText}>{item.level}</Text>
              <Text style={styles.metaText}>·</Text>
              <Text style={styles.metaText}>{item.difficulty || '中等'}</Text>
            </View>
            <View style={styles.tagRow}>
              {(item.tags || []).map(t => (
                <View key={t} style={styles.tag}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.questionCount}>{item.questions.length} 道题</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

function ReadingDetail({ article, onBack, colors, shadows }) {
  const [selectedOpts, setSelectedOpts] = useState({});
  const [showAnswers, setShowAnswers] = useState({});

  const selectOpt = (qi, opt) => {
    setSelectedOpts(prev => ({ ...prev, [qi]: opt }));
    setShowAnswers(prev => ({ ...prev, [qi]: true }));
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backText}>← 返回列表</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.articleCard}>
          <Text style={styles.articleTitle}>{article.title}</Text>
          <Text style={styles.articleMeta}>{article.source} · {article.level}</Text>
          <Text style={styles.passage}>{article.passage}</Text>
        </View>

        {article.vocabulary && article.vocabulary.length > 0 && (
          <View style={styles.vocabCard}>
            <Text style={styles.sectionTitle}>单词表</Text>
            {article.vocabulary.map((v, i) => (
              <Text key={i} style={styles.vocabItem}>
                <Text style={{ fontWeight: '600', color: COLORS.primary }}>{v.jp}</Text>
                {' '}({v.kana}) {v.cn}
              </Text>
            ))}
          </View>
        )}

        {article.questions.map((q, qi) => {
          const sel = selectedOpts[qi];
          const show = showAnswers[qi];
          const isCorrect = sel === q.answer;
          return (
            <View key={qi} style={styles.questionBlock}>
              <Text style={styles.qLabel}>Q{qi + 1}.</Text>
              <Text style={styles.qText}>{q.question}</Text>
              {q.options.map((opt, oi) => {
                let oStyle = styles.optBtn;
                let tStyle = styles.optText;
                if (show && opt === q.answer) {
                  oStyle = [styles.optBtn, styles.optCorrect];
                  tStyle = [styles.optText, { color: COLORS.correct }];
                } else if (show && opt === sel && !isCorrect) {
                  oStyle = [styles.optBtn, styles.optWrong];
                  tStyle = [styles.optText, { color: COLORS.error }];
                }
                return (
                  <TouchableOpacity
                    key={oi}
                    style={oStyle}
                    onPress={() => !show && selectOpt(qi, opt)}
                    activeOpacity={show ? 1 : 0.7}
                  >
                    <Text style={tStyle}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
              {show && (
                <View style={styles.answerBox}>
                  <Text style={{ color: isCorrect ? COLORS.correct : COLORS.error, fontWeight: '700' }}>
                    {isCorrect ? '正确！' : '错误'}
                  </Text>
                  <Text style={styles.answerExp}>{q.explanation}</Text>
                </View>
              )}
            </View>
          );
        })}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingTop: 50 },
  title: { fontSize: FONT.xl, fontWeight: '700', color: COLORS.text, paddingHorizontal: 16, marginBottom: 12 },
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
  cardTitle: { fontSize: FONT.md, fontWeight: '600', color: COLORS.text },
  cardMeta: { flexDirection: 'row', gap: 6, marginTop: 6 },
  metaText: { fontSize: FONT.xs, color: COLORS.textSecondary },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  tag: {
    backgroundColor: 'rgba(108,92,231,0.1)', paddingHorizontal: 8,
    paddingVertical: 2, borderRadius: 8,
  },
  tagText: { fontSize: 10, color: COLORS.primary },
  questionCount: { fontSize: FONT.xs, color: COLORS.textSecondary, marginTop: 8 },
  backBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  backText: { fontSize: FONT.md, color: COLORS.primary, fontWeight: '600' },
  articleCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, padding: 20,
    borderRadius: RADIUS, ...SHADOW,
  },
  articleTitle: { fontSize: FONT.xl, fontWeight: '700', color: COLORS.text },
  articleMeta: { fontSize: FONT.xs, color: COLORS.textSecondary, marginTop: 4 },
  passage: { fontSize: FONT.md, lineHeight: 28, color: COLORS.text, marginTop: 16 },
  vocabCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12, padding: 16,
    borderRadius: RADIUS_SM, ...SHADOW,
  },
  sectionTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  vocabItem: { fontSize: FONT.sm, color: COLORS.text, lineHeight: 24 },
  questionBlock: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 12, padding: 16,
    borderRadius: RADIUS_SM, ...SHADOW,
  },
  qLabel: { fontSize: FONT.sm, color: COLORS.primary, fontWeight: '700', marginBottom: 4 },
  qText: { fontSize: FONT.md, color: COLORS.text, marginBottom: 12, lineHeight: 24 },
  optBtn: {
    padding: 12, borderRadius: 12, marginBottom: 4,
    borderWidth: 2, borderColor: 'transparent',
    backgroundColor: 'rgba(108,92,231,0.04)',
  },
  optCorrect: { borderColor: COLORS.correct, backgroundColor: 'rgba(0,184,148,0.06)' },
  optWrong: { borderColor: COLORS.error, backgroundColor: 'rgba(225,112,85,0.06)' },
  optText: { fontSize: FONT.sm, color: COLORS.text },
  answerBox: { marginTop: 8, padding: 12, backgroundColor: 'rgba(108,92,231,0.04)', borderRadius: 12 },
  answerExp: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 4, lineHeight: 20 },
});
