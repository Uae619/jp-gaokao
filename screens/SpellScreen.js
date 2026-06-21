// 单词拼写练习 — 看中文释义输入日语
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Animated, ScrollView, Dimensions,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { RADIUS, RADIUS_SM, FONT } from '../theme';
import { addMistake, markWordLearned } from '../storage';
import n5 from '../data/words_n5.json';
import n4 from '../data/words_n4.json';
import n3 from '../data/words_n3.json';
import n2 from '../data/words_n2.json';
import n1 from '../data/words_n1.json';
import junior from '../data/words_junior.json';
import senior from '../data/words_senior.json';
import seniorBook1 from '../data/words_senior_book1.json';

const ALL = [...n5, ...n4, ...n3, ...n2, ...n1, ...junior, ...senior, ...seniorBook1];

export default function SpellScreen() {
  const { colors, shadows } = useTheme();
  const [level, setLevel] = useState('all');
  const [word, setWord] = useState(null);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [wordIndex, setWordIndex] = useState(0);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const inputRef = useRef(null);

  const pool = level === 'all' ? ALL : ALL.filter(w => w.level === level || w.level === level.toUpperCase());

  const pickWord = () => {
    if (pool.length === 0) return;
    const idx = wordIndex % pool.length;
    setWord(pool[idx]);
    setInput('');
    setFeedback(null);
    setShowAnswer(false);
    scaleAnim.setValue(1);
  };

  useEffect(() => { setWordIndex(0); }, [level]);
  useEffect(() => { pickWord(); }, [level, wordIndex]);

  const checkAnswer = () => {
    if (!word || !input.trim()) return;
    const userInput = input.trim();

    // 模糊匹配：假名或汉字都接受
    const isCorrect =
      userInput === word.word ||
      userInput === word.kana ||
      userInput === word.word.replace(/[^぀-ゟ゠-ヿ一-鿿]/g, '');

    setFeedback(isCorrect ? 'correct' : 'wrong');
    setShowAnswer(true);
    setScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));

    if (isCorrect) {
      markWordLearned(word.word);
      Animated.spring(scaleAnim, { toValue: 1.1, friction: 4, useNativeDriver: true }).start(() => {
        Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
      });
    } else {
      addMistake({
        question: `请写出日语单词：${word.meaning}`,
        answer: word.word,
        userAnswer: userInput,
        explanation: `${word.word}（${word.kana}）= ${word.meaning}`,
      });
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  };

  const nextWord = () => setWordIndex(i => i + 1);

  if (!word) return <View style={[styles.container, { backgroundColor: colors.bg }]} />;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.headerBg }]}>
        <Text style={styles.headerTitle}>单词拼写</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Level Filter */}
        <View style={styles.levelRow}>
          {['all', 'N5', 'N4', 'N3', 'N2', 'N1', '初中', '高中'].map(l => (
            <TouchableOpacity
              key={l}
              style={[styles.levelBtn, level === l && { backgroundColor: colors.primary }]}
              onPress={() => setLevel(l)}
            >
              <Text style={[styles.levelText, level === l && { color: '#FFF' }]}>
                {l === 'all' ? '全部' : l}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Score */}
        <View style={[styles.scoreRow, { backgroundColor: colors.cardBg, ...shadows }]}>
          <Text style={[styles.scoreText, { color: colors.text }]}>
            {score.correct} / {score.total}
          </Text>
          <Text style={[styles.scorePercent, { color: colors.textSecondary }]}>
            {score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0}%
          </Text>
        </View>

        {/* Question Card */}
        <Animated.View
          style={[
            styles.questionCard,
            { backgroundColor: colors.cardBg, ...shadows },
            { transform: [{ translateX: shakeAnim }, { scale: scaleAnim }] },
          ]}
        >
          <Text style={[styles.questionLabel, { color: colors.textSecondary }]}>请写出日语单词：</Text>
          <Text style={[styles.questionMeaning, { color: colors.text }]}>{word.meaning}</Text>
          {word.part_of_speech && (
            <Text style={[styles.posTag, { color: colors.primary, backgroundColor: colors.primaryLight + '30' }]}>
              {word.part_of_speech}
            </Text>
          )}
        </Animated.View>

        {/* Input */}
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            {
              backgroundColor: colors.cardBg,
              color: colors.text,
              borderColor:
                feedback === 'correct' ? colors.correct :
                feedback === 'wrong' ? colors.error :
                colors.border,
            },
          ]}
          placeholder="输入日语单词…"
          placeholderTextColor={colors.textLight}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={!showAnswer ? checkAnswer : nextWord}
          autoFocus
        />

        {/* Answer */}
        {showAnswer && (
          <View style={[styles.answerCard, { backgroundColor: feedback === 'correct' ? colors.correct + '15' : colors.error + '15' }]}>
            <Text style={[styles.answerTitle, { color: feedback === 'correct' ? colors.correct : colors.error }]}>
              {feedback === 'correct' ? '正确！' : '错误'}
            </Text>
            <Text style={[styles.answerWord, { color: colors.text }]}>
              {word.word}（{word.kana}）
            </Text>
            {word.examples && word.examples[0] && (
              <Text style={[styles.answerEx, { color: colors.textSecondary }]}>
                {word.examples[0].jp} → {word.examples[0].cn}
              </Text>
            )}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.btnRow}>
          {!showAnswer ? (
            <TouchableOpacity
              style={[styles.checkBtn, { backgroundColor: colors.primary }]}
              onPress={checkAnswer}
            >
              <Text style={styles.checkBtnText}>确认</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.checkBtn, { backgroundColor: colors.secondary }]}
              onPress={nextWord}
            >
              <Text style={styles.checkBtnText}>下一题</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { fontSize: FONT.xl, fontWeight: '700', color: '#FFF' },
  scroll: { paddingHorizontal: 16, alignItems: 'center' },
  levelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16, justifyContent: 'center' },
  levelBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  levelText: { fontSize: FONT.xs, fontWeight: '600' },
  scoreRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 16, padding: 14, borderRadius: RADIUS_SM, width: '100%',
  },
  scoreText: { fontSize: FONT.lg, fontWeight: '700' },
  scorePercent: { fontSize: FONT.md, fontWeight: '600' },
  questionCard: {
    width: '100%', marginTop: 20, padding: 24, borderRadius: RADIUS, alignItems: 'center',
  },
  questionLabel: { fontSize: FONT.sm },
  questionMeaning: { fontSize: FONT.xxl, fontWeight: '700', marginTop: 8 },
  posTag: {
    fontSize: FONT.xs, marginTop: 8, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12,
  },
  input: {
    width: '100%', marginTop: 20, padding: 16, fontSize: FONT.xl,
    borderRadius: RADIUS_SM, borderWidth: 2, textAlign: 'center',
  },
  answerCard: {
    width: '100%', marginTop: 16, padding: 16, borderRadius: RADIUS_SM, alignItems: 'center',
  },
  answerTitle: { fontSize: FONT.lg, fontWeight: '700', marginBottom: 8 },
  answerWord: { fontSize: FONT.xl, fontWeight: '600' },
  answerEx: { fontSize: FONT.sm, marginTop: 8, textAlign: 'center' },
  btnRow: { marginTop: 20, width: '100%' },
  checkBtn: {
    padding: 16, borderRadius: RADIUS_SM, alignItems: 'center',
  },
  checkBtnText: { fontSize: FONT.lg, fontWeight: '700', color: '#FFF' },
});
