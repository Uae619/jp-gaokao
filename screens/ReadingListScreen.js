// 阅读理解 — 闯关模式
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../lib/theme-context';
import { RADIUS, RADIUS_SM, FONT } from '../theme';
import { getReadingHistory, markReadingCompleted } from '../storage';
import readingsData from '../data/readings.json';

// 按 N5→N4→N3 排序
const LEVEL_ORDER = { N5: 1, N4: 2, N3: 3 };
const sorted = [...readingsData].sort((a, b) => {
  if (a.level !== b.level) return (LEVEL_ORDER[a.level] || 9) - (LEVEL_ORDER[b.level] || 9);
  return a.id.localeCompare(b.id);
});

export default function ReadingListScreen() {
  const { colors, shadows } = useTheme();
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState({});

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    const h = await getReadingHistory();
    const map = {};
    h.forEach(r => { map[r.id] = r; });
    setHistory(map);
  };

  const completedCount = Object.keys(history).length;
  const totalCount = sorted.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // 关卡解锁：第一关永远解锁，后续关需前一关完成
  const isUnlocked = (index) => {
    if (index === 0) return true;
    const prevId = sorted[index - 1].id;
    return !!history[prevId];
  };

  if (selected) {
    return (
      <ChallengeDetail
        article={selected}
        history={history}
        onBack={() => { setSelected(null); loadHistory(); }}
        onNext={() => {
          const idx = sorted.findIndex(a => a.id === selected.id);
          if (idx >= 0 && idx < sorted.length - 1) {
            setSelected(sorted[idx + 1]);
          }
        }}
        hasNext={sorted.findIndex(a => a.id === selected.id) < sorted.length - 1}
        colors={colors} shadows={shadows}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]}>阅读理解</Text>

      {/* 总进度 */}
      <View style={[styles.progressCard, { backgroundColor: colors.cardBg, ...shadows }]}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: colors.text }]}>
            闯关进度
          </Text>
          <Text style={[styles.progressCount, { color: colors.primary }]}>
            {completedCount}/{totalCount}
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.primaryLight + '30' }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progressPct}%` }]} />
        </View>
        {completedCount === totalCount && (
          <Text style={[styles.allClear, { color: colors.accent }]}>全部通关!</Text>
        )}
      </View>

      {/* 关卡列表 */}
      <FlatList
        data={sorted}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item, index }) => {
          const unlocked = isUnlocked(index);
          const record = history[item.id];
          const done = !!record;
          const stars = done ? getStars(record.score, item.questions.length) : 0;

          return (
            <View style={{ paddingHorizontal: 16 }}>
              {/* 连接线 */}
              {index > 0 && (
                <View style={styles.connector}>
                  <View style={[styles.connectorLine, { backgroundColor: unlocked ? colors.primary : colors.border }]} />
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.levelCard,
                  { backgroundColor: colors.cardBg, ...shadows },
                  !unlocked && { opacity: 0.5 },
                ]}
                onPress={() => unlocked && setSelected(item)}
                activeOpacity={unlocked ? 0.85 : 1}
                disabled={!unlocked}
              >
                {/* 关卡号 */}
                <View style={[
                  styles.levelNum,
                  { backgroundColor: done ? colors.correct : unlocked ? colors.primary : colors.border },
                ]}>
                  <Text style={styles.levelNumText}>
                    {done ? '✓' : unlocked ? index + 1 : '锁'}
                  </Text>
                </View>

                {/* 信息 */}
                <View style={styles.levelInfo}>
                  <Text style={[styles.levelTitle, { color: colors.text }]}>{item.title}</Text>
                  <View style={styles.levelMeta}>
                    <View style={[styles.levelBadge, { backgroundColor: colors.primaryLight + '30' }]}>
                      <Text style={[styles.levelBadgeText, { color: colors.primary }]}>{item.level}</Text>
                    </View>
                    <Text style={[styles.levelQCount, { color: colors.textSecondary }]}>
                      {item.questions.length} 题 · {item.difficulty || '中等'}
                    </Text>
                  </View>
                </View>

                {/* 状态 */}
                <View style={styles.levelStatus}>
                  {!unlocked ? (
                    <Text style={[styles.statusText, { color: colors.textLight }]}>未解锁</Text>
                  ) : done ? (
                    <View style={styles.starsRow}>
                      {[1, 2, 3].map(s => (
                        <Text key={s} style={[styles.starIcon, { opacity: s <= stars ? 1 : 0.2 }]}>
                          ★
                        </Text>
                      ))}
                    </View>
                  ) : (
                    <View style={[styles.challengeBtn, { backgroundColor: colors.primary }]}>
                      <Text style={styles.challengeBtnText}>挑战</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

// ─── 闯关答题界面 ───
function ChallengeDetail({ article, history, onBack, onNext, hasNext, colors, shadows }) {
  const [phase, setPhase] = useState('read'); // read → quiz → result
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showAnswer, setShowAnswer] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const questions = article.questions || [];
  const q = questions[currentQ];
  const sel = answers[currentQ];
  const isCorrect = sel === q?.answer;
  const answeredCount = Object.keys(answers).length;

  const selectOption = (opt) => {
    setAnswers(prev => ({ ...prev, [currentQ]: opt }));
    setShowAnswer(true);
  };

  const goNext = () => {
    if (currentQ < questions.length - 1) {
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
        setCurrentQ(currentQ + 1);
        setShowAnswer(false);
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      });
    }
  };

  const finishQuiz = async () => {
    const correctCount = questions.filter((q, i) => answers[i] === q.answer).length;
    const score = Math.round((correctCount / questions.length) * 100);
    await markReadingCompleted(article.id, score);
    setPhase('result');
  };

  // 结果界面
  if (phase === 'result') {
    const correctCount = questions.filter((q, i) => answers[i] === q.answer).length;
    const score = Math.round((correctCount / questions.length) * 100);
    const stars = getStars(score, questions.length);
    const isPerfect = correctCount === questions.length;

    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <ScrollView contentContainerStyle={styles.resultWrap} showsVerticalScrollIndicator={false}>
          <Text style={[styles.resultIcon, { color: isPerfect ? colors.accent : colors.primary }]}>
            {isPerfect ? '通关!' : '完成!'}
          </Text>
          <View style={styles.starsRowLarge}>
            {[1, 2, 3].map(s => (
              <Text key={s} style={[styles.starLarge, { opacity: s <= stars ? 1 : 0.15, color: colors.accent }]}>
                ★
              </Text>
            ))}
          </View>
          <Text style={[styles.resultScore, { color: colors.text }]}>
            {correctCount}/{questions.length} 正确 ({score}%)
          </Text>

          <View style={[styles.resultCard, { backgroundColor: colors.cardBg, ...shadows }]}>
            <Text style={[styles.resultTitle, { color: colors.text }]}>{article.title}</Text>
            <View style={styles.resultRow}>
              <View style={styles.resultItem}>
                <Text style={[styles.resultVal, { color: colors.correct }]}>{correctCount}</Text>
                <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>正确</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultVal, { color: colors.error }]}>{questions.length - correctCount}</Text>
                <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>错误</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={[styles.resultVal, { color: colors.accent }]}>{'★'.repeat(stars)}</Text>
                <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>评级</Text>
              </View>
            </View>
          </View>

          <View style={styles.resultBtns}>
            <TouchableOpacity style={[styles.backToListBtn, { borderColor: colors.primary }]} onPress={onBack}>
              <Text style={[styles.backToListText, { color: colors.primary }]}>返回列表</Text>
            </TouchableOpacity>
            {hasNext && (
              <TouchableOpacity style={[styles.nextBtn, { backgroundColor: colors.primary }]} onPress={onNext}>
                <Text style={styles.nextBtnText}>下一关</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* 顶部导航 */}
      <View style={styles.quizHeader}>
        <TouchableOpacity onPress={onBack}>
          <Text style={[styles.backText, { color: colors.primary }]}>← 退出</Text>
        </TouchableOpacity>
        <Text style={[styles.quizProgress, { color: colors.textSecondary }]}>
          {answeredCount}/{questions.length} 题
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 文章（仅阅读阶段显示） */}
        {phase === 'read' && (
          <View style={[styles.articleCard, { backgroundColor: colors.cardBg, ...shadows }]}>
            <Text style={[styles.articleTitle, { color: colors.text }]}>{article.title}</Text>
            <Text style={[styles.articleMeta, { color: colors.textSecondary }]}>{article.source} · {article.level}</Text>
            <Text style={[styles.passage, { color: colors.text }]}>{article.passage}</Text>
            {article.vocabulary && article.vocabulary.length > 0 && (
              <View style={[styles.vocabBox, { backgroundColor: colors.primaryLight + '10' }]}>
                <Text style={[styles.vocabTitle, { color: colors.primary }]}>单词表</Text>
                {article.vocabulary.map((v, i) => (
                  <Text key={i} style={[styles.vocabItem, { color: colors.text }]}>
                    <Text style={{ fontWeight: '600', color: colors.primary }}>{v.jp}</Text>
                    {' '}({v.kana}) {v.cn}
                  </Text>
                ))}
              </View>
            )}
            <TouchableOpacity
              style={[styles.startBtn, { backgroundColor: colors.primary }]}
              onPress={() => setPhase('quiz')}
            >
              <Text style={styles.startBtnText}>开始答题</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 答题阶段 */}
        {phase === 'quiz' && q && (
          <Animated.View style={{ opacity: fadeAnim }}>
            <View style={[styles.questionBlock, { backgroundColor: colors.cardBg, ...shadows }]}>
              <Text style={[styles.qLabel, { color: colors.primary }]}>
                第 {currentQ + 1} 题 / {questions.length}
              </Text>
              <Text style={[styles.qText, { color: colors.text }]}>{q.question}</Text>
              {q.options.map((opt, oi) => {
                let oStyle = [styles.optBtn];
                let tStyle = [styles.optText, { color: colors.text }];
                if (showAnswer && opt === q.answer) {
                  oStyle.push({ borderColor: colors.correct, backgroundColor: colors.correct + '10' });
                  tStyle.push({ color: colors.correct });
                } else if (showAnswer && opt === sel && !isCorrect) {
                  oStyle.push({ borderColor: colors.error, backgroundColor: colors.error + '10' });
                  tStyle.push({ color: colors.error });
                }
                return (
                  <TouchableOpacity
                    key={oi}
                    style={oStyle}
                    onPress={() => !showAnswer && selectOption(opt)}
                    activeOpacity={showAnswer ? 1 : 0.7}
                  >
                    <Text style={tStyle}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {showAnswer && (
              <View style={[styles.answerBox, { backgroundColor: colors.cardBg, ...shadows }]}>
                <Text style={{ color: isCorrect ? colors.correct : colors.error, fontWeight: '700', fontSize: FONT.md }}>
                  {isCorrect ? '正确' : '错误'}
                </Text>
                <Text style={[styles.answerExp, { color: colors.textSecondary }]}>{q.explanation}</Text>
                {currentQ < questions.length - 1 ? (
                  <TouchableOpacity style={[styles.nextQBtn, { backgroundColor: colors.primary }]} onPress={goNext}>
                    <Text style={styles.nextQBtnText}>下一题</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={[styles.finishBtn, { backgroundColor: colors.secondary }]} onPress={finishQuiz}>
                    <Text style={styles.finishBtnText}>查看结果</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </Animated.View>
        )}
        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

// ─── 星级计算 ───
function getStars(score, totalQuestions) {
  const pct = totalQuestions > 0 ? score / totalQuestions : score / 100;
  if (score === totalQuestions) return 3;
  if (pct >= 0.6) return 2;
  return 1;
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50 },
  title: { fontSize: FONT.xl, fontWeight: '700', paddingHorizontal: 16, marginBottom: 12 },

  // 进度
  progressCard: { marginHorizontal: 16, padding: 16, borderRadius: RADIUS_SM, marginBottom: 8 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: FONT.md, fontWeight: '600' },
  progressCount: { fontSize: FONT.md, fontWeight: '700' },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  allClear: { fontSize: FONT.sm, fontWeight: '700', textAlign: 'center', marginTop: 8 },

  // 连接线
  connector: { alignItems: 'center', height: 24 },
  connectorLine: { width: 2, height: '100%' },

  // 关卡卡片
  levelCard: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: RADIUS_SM, marginBottom: 4,
  },
  levelNum: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  levelNumText: { fontSize: FONT.lg, fontWeight: '700', color: '#FFF' },
  levelInfo: { flex: 1 },
  levelTitle: { fontSize: FONT.md, fontWeight: '600' },
  levelMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  levelBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  levelBadgeText: { fontSize: 10, fontWeight: '600' },
  levelQCount: { fontSize: FONT.xs },
  levelStatus: { marginLeft: 8 },
  statusText: { fontSize: FONT.xs },
  starsRow: { flexDirection: 'row', gap: 2 },
  starIcon: { fontSize: 20, color: '#F59E0B' },
  challengeBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14 },
  challengeBtnText: { fontSize: FONT.sm, fontWeight: '600', color: '#FFF' },

  // 文章详情
  quizHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  backText: { fontSize: FONT.md, fontWeight: '600' },
  quizProgress: { fontSize: FONT.sm },
  articleCard: { marginHorizontal: 16, padding: 20, borderRadius: RADIUS, marginBottom: 16 },
  articleTitle: { fontSize: FONT.xl, fontWeight: '700' },
  articleMeta: { fontSize: FONT.xs, marginTop: 4 },
  passage: { fontSize: FONT.md, lineHeight: 28, marginTop: 16 },
  vocabBox: { marginTop: 16, padding: 14, borderRadius: RADIUS_SM },
  vocabTitle: { fontSize: FONT.sm, fontWeight: '700', marginBottom: 8 },
  vocabItem: { fontSize: FONT.sm, lineHeight: 24 },
  startBtn: { marginTop: 20, padding: 16, borderRadius: RADIUS_SM, alignItems: 'center' },
  startBtnText: { fontSize: FONT.lg, fontWeight: '700', color: '#FFF' },

  // 答题
  questionBlock: { marginHorizontal: 16, marginTop: 12, padding: 16, borderRadius: RADIUS_SM },
  qLabel: { fontSize: FONT.sm, fontWeight: '700', marginBottom: 8 },
  qText: { fontSize: FONT.md, marginBottom: 12, lineHeight: 24 },
  optBtn: {
    padding: 14, borderRadius: 12, marginBottom: 6,
    borderWidth: 2, borderColor: 'transparent',
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  optText: { fontSize: FONT.sm },
  answerBox: { marginHorizontal: 16, marginTop: 12, padding: 16, borderRadius: RADIUS_SM },
  answerExp: { fontSize: FONT.sm, marginTop: 8, lineHeight: 22 },
  nextQBtn: { marginTop: 12, padding: 14, borderRadius: RADIUS_SM, alignItems: 'center' },
  nextQBtnText: { fontSize: FONT.md, fontWeight: '600', color: '#FFF' },
  finishBtn: { marginTop: 12, padding: 14, borderRadius: RADIUS_SM, alignItems: 'center' },
  finishBtnText: { fontSize: FONT.md, fontWeight: '600', color: '#FFF' },

  // 结果
  resultWrap: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 16 },
  resultIcon: { fontSize: FONT.title, fontWeight: '700', marginBottom: 12 },
  starsRowLarge: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  starLarge: { fontSize: 48 },
  resultScore: { fontSize: FONT.lg, fontWeight: '600', marginBottom: 24 },
  resultCard: { width: '100%', padding: 20, borderRadius: RADIUS_SM, marginBottom: 24 },
  resultTitle: { fontSize: FONT.md, fontWeight: '600', textAlign: 'center', marginBottom: 16 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-around' },
  resultItem: { alignItems: 'center' },
  resultVal: { fontSize: FONT.xl, fontWeight: '700' },
  resultLabel: { fontSize: FONT.xs, marginTop: 4 },
  resultBtns: { flexDirection: 'row', gap: 12, width: '100%', justifyContent: 'center' },
  backToListBtn: { flex: 1, padding: 14, borderRadius: RADIUS_SM, borderWidth: 2, alignItems: 'center' },
  backToListText: { fontSize: FONT.md, fontWeight: '600' },
  nextBtn: { flex: 1, padding: 14, borderRadius: RADIUS_SM, alignItems: 'center' },
  nextBtnText: { fontSize: FONT.md, fontWeight: '600', color: '#FFF' },
});
