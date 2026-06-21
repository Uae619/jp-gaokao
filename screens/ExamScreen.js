import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Animated, Alert,
} from 'react-native';
import { useTheme } from '../lib/theme-context';
import { COLORS, RADIUS, RADIUS_SM, SHADOW, FONT } from '../theme';
import { addExamRecord, addMistake } from '../storage';
import gaokaoData from '../data/exams_gaokao.json';
import mockData from '../data/exams_mock.json';
import practiceData from '../data/exams_practice.json';

export default function ExamScreen() {
  const { colors, shadows } = useTheme();
  const [mode, setMode] = useState('menu'); // menu | practice | gaokao | mock
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const startPractice = (count = 10) => {
    const shuffled = [...practiceData].sort(() => 0.5 - Math.random());
    setQuestions(shuffled.slice(0, count));
    setCurrentQ(0);
    setSelectedOpt(null);
    setShowAnswer(false);
    setMode('practice');
  };

  const startGaokao = (year) => {
    const paper = gaokaoData.find(g => g.year === year);
    if (paper) {
      setQuestions(paper.questions);
      setCurrentQ(0);
      setSelectedOpt(null);
      setShowAnswer(false);
      setMode('practice');
    }
  };

  const startMock = (idx) => {
    const paper = mockData[idx];
    if (paper) {
      setQuestions(paper.questions);
      setCurrentQ(0);
      setSelectedOpt(null);
      setShowAnswer(false);
      setMode('practice');
    }
  };

  // 答题统计
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const selectOption = (opt) => {
    setSelectedOpt(opt);
    setShowAnswer(true);
    setAnsweredCount(prev => prev + 1);
    const q = questions[currentQ];
    if (opt === q.answer) {
      setCorrectCount(prev => prev + 1);
    } else {
      // 错题加入错题本
      addMistake({
        question: q.question,
        answer: q.answer,
        userAnswer: opt,
        explanation: q.explanation,
        grammar_point: q.grammar_point || '',
      });
    }
  };

  // 交卷
  const submitExam = () => {
    addExamRecord({
      title: mode === 'gaokao' ? '高考真题' : mode === 'mock' ? '模拟卷' : '日常训练',
      correct: correctCount,
      total: questions.length,
      score: Math.round((correctCount / questions.length) * 100),
    });
    Alert.alert(
      '测验结果',
      `正确：${correctCount}/${questions.length}\n正确率：${Math.round((correctCount / questions.length) * 100)}%`,
      [{ text: '确定', onPress: () => setMode('menu') }]
    );
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelectedOpt(null);
      setShowAnswer(false);
    }
  };
  const prevQuestion = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setSelectedOpt(null);
      setShowAnswer(false);
    }
  };

  if (mode === 'practice' && questions.length > 0) {
    const q = questions[currentQ];
    const isCorrect = selectedOpt === q.answer;
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => setMode('menu')} style={styles.backBtn}>
          <Text style={styles.backText}>← 返回题库</Text>
        </TouchableOpacity>
        <Text style={styles.counter}>第 {currentQ + 1} / {questions.length} 题</Text>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>{q.question}</Text>
          </View>
          {q.options.map((opt, i) => {
            let optStyle = styles.optionBtn;
            let textStyle = styles.optionText;
            if (showAnswer && opt === q.answer) {
              optStyle = [styles.optionBtn, styles.optionCorrect];
              textStyle = [styles.optionText, { color: COLORS.correct }];
            } else if (showAnswer && opt === selectedOpt && !isCorrect) {
              optStyle = [styles.optionBtn, styles.optionWrong];
              textStyle = [styles.optionText, { color: COLORS.error }];
            }
            return (
              <TouchableOpacity
                key={i}
                style={optStyle}
                onPress={() => !showAnswer && selectOption(opt)}
                activeOpacity={showAnswer ? 1 : 0.7}
              >
                <Text style={textStyle}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
          {showAnswer && (
            <View style={styles.answerCard}>
              <Text style={[styles.answerTitle, { color: isCorrect ? COLORS.correct : COLORS.error }]}>
                {isCorrect ? '正确！' : '错误'}
              </Text>
              <Text style={styles.answerLabel}>正确答案：{q.answer}</Text>
              <Text style={styles.answerExplanation}>{q.explanation}</Text>
            </View>
          )}
          <View style={styles.navRow}>
            <TouchableOpacity style={styles.navBtn} onPress={prevQuestion} disabled={currentQ === 0}>
              <Text style={[styles.navBtnText, currentQ === 0 && { opacity: 0.3 }]}>◀ 上一题</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.navBtn, styles.navBtnPrimary]}
              onPress={nextQuestion}
              disabled={currentQ >= questions.length - 1}
            >
              <Text style={[styles.navBtnText, { color: COLORS.white }]}>下一题 ▶</Text>
            </TouchableOpacity>
          </View>
          {answeredCount > 0 && (
            <TouchableOpacity style={styles.submitBtn} onPress={submitExam}>
              <Text style={styles.submitBtnText}>
                交卷（已答 {answeredCount} 题，正确 {correctCount} 题）
              </Text>
            </TouchableOpacity>
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    );
  }

  // Menu mode
  return (
    <View style={styles.container}>
      <Text style={styles.title}>题库系统</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 日常训练 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>日常训练</Text>
          <View style={styles.btnRow}>
            {[5, 10, 15].map(n => (
              <TouchableOpacity key={n} style={styles.menuBtn} onPress={() => startPractice(n)}>
                <Text style={styles.menuBtnText}>{n}题</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 高考真题 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>高考真题</Text>
          {gaokaoData.map(g => (
            <TouchableOpacity key={g.year} style={styles.paperBtn} onPress={() => startGaokao(g.year)}>
              <Text style={styles.paperTitle}>{g.title}</Text>
              <Text style={styles.paperSub}>{g.questions.length} 题</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 地方模拟 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>地方模拟卷</Text>
          {mockData.map((m, i) => (
            <TouchableOpacity key={i} style={styles.paperBtn} onPress={() => startMock(i)}>
              <Text style={styles.paperTitle}>{m.title}</Text>
              <Text style={styles.paperSub}>{m.questions.length} 题 · {m.region}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingTop: 50 },
  title: { fontSize: FONT.xl, fontWeight: '700', color: COLORS.text, paddingHorizontal: 16, marginBottom: 12 },
  backBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  backText: { fontSize: FONT.md, color: COLORS.primary, fontWeight: '600' },
  counter: { fontSize: FONT.sm, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 12 },
  questionCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, padding: 20,
    borderRadius: RADIUS, marginBottom: 16, ...SHADOW,
  },
  questionText: { fontSize: FONT.lg, lineHeight: 28, color: COLORS.text },
  optionBtn: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginVertical: 4,
    padding: 16, borderRadius: RADIUS_SM, borderWidth: 2, borderColor: 'transparent', ...SHADOW,
  },
  optionCorrect: { borderColor: COLORS.correct, backgroundColor: 'rgba(0,184,148,0.06)' },
  optionWrong: { borderColor: COLORS.error, backgroundColor: 'rgba(225,112,85,0.06)' },
  optionText: { fontSize: FONT.md, color: COLORS.text },
  answerCard: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 16, padding: 16,
    borderRadius: RADIUS_SM, ...SHADOW,
  },
  answerTitle: { fontSize: FONT.lg, fontWeight: '700', marginBottom: 8 },
  answerLabel: { fontSize: FONT.sm, color: COLORS.text, marginBottom: 8, fontWeight: '600' },
  answerExplanation: { fontSize: FONT.sm, color: COLORS.textSecondary, lineHeight: 22 },
  navRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 12 },
  navBtn: {
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS_SM,
    backgroundColor: COLORS.white, ...SHADOW,
  },
  navBtnPrimary: { backgroundColor: COLORS.primary },
  navBtnText: { fontSize: FONT.md, fontWeight: '600', color: COLORS.text },
  section: {
    backgroundColor: COLORS.white, marginHorizontal: 16, marginVertical: 8,
    padding: 16, borderRadius: RADIUS_SM, ...SHADOW,
  },
  sectionTitle: { fontSize: FONT.md, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  btnRow: { flexDirection: 'row', gap: 8 },
  menuBtn: {
    flex: 1, paddingVertical: 12, borderRadius: RADIUS_SM,
    backgroundColor: COLORS.primary, alignItems: 'center',
  },
  menuBtnText: { fontSize: FONT.md, fontWeight: '600', color: COLORS.white },
  paperBtn: {
    padding: 12, borderRadius: 12, backgroundColor: 'rgba(108,92,231,0.04)',
    marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  paperTitle: { fontSize: FONT.sm, color: COLORS.text, flex: 1 },
  paperSub: { fontSize: FONT.xs, color: COLORS.textSecondary },
  submitBtn: {
    marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: RADIUS_SM,
    backgroundColor: COLORS.secondary, alignItems: 'center',
  },
  submitBtnText: { fontSize: FONT.md, fontWeight: '600', color: COLORS.white },
});
