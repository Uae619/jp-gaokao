// 数据持久化模块
// 设计原则：
//   - 内置数据（单词/语法/题目）在JSON文件中，更新App时会被替换
//   - 用户进度（已学单词/收藏/成绩/连续天数）存在AsyncStorage中，更新后保留
//   - 每条用户数据带版本号，方便未来迁移

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  LEARNED_WORDS: '@jp_gaokao/learned_words',      // 已掌握的单词 {word: {learnedAt, lastReview, reviewCount}}
  FAVORITE_WORDS: '@jp_gaokao/favorite_words',    // 收藏的单词 [word, ...]
  WORD_PROGRESS: '@jp_gaokao/word_progress',      // 单词学习进度 {level: {index, date}}
  EXAM_HISTORY: '@jp_gaokao/exam_history',         // 做题记录 [{id, date, score, total, details}]
  GRAMMAR_MASTERED: '@jp_gaokao/grammar_mastered', // 已掌握的语法 [grammar_point, ...]
  STUDY_STREAK: '@jp_gaokao/study_streak',         // 连续学习天数 {current, longest, lastDate}
  DAILY_PROGRESS: '@jp_gaokao/daily_progress',     // 今日进度 {date, wordsLearned, questionsAnswered}
  MISTAKE_BOOK: '@jp_gaokao/mistake_book',         // 错题本 [{question, answer, userAnswer, explanation, date}]
  READING_HISTORY: '@jp_gaokao/reading_history',   // 阅读记录 [{id, completedAt, score}]
  WRITING_HISTORY: '@jp_gaokao/writing_history',   // 作文记录 [{id, completedAt}]
  PLAN_DATA: '@jp_gaokao/plan_data',               // 学习计划 {type, startDate, currentDay, completedDays}
  CHAT_HISTORY: '@jp_gaokao/chat_history',         // AI 聊天历史 [{id, title, messages, updatedAt}]
  VIBRATION: '@jp_gaokao/vibration_enabled',       // 震动开关 (boolean)
  APP_VERSION: '@jp_gaokao/app_version',           // App版本号
};

// ─── 通用读写 ───

async function get(key, defaultValue = null) {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (e) {
    console.error('Storage get error:', key, e);
    return defaultValue;
  }
}

async function set(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage set error:', key, e);
  }
}

// ─── 单词学习进度 ───

// 获取所有已学单词
export async function getLearnedWords() {
  return await get(KEYS.LEARNED_WORDS, {});
}

// 标记单词为已学
export async function markWordLearned(word) {
  const learned = await getLearnedWords();
  const now = new Date().toISOString();
  if (!learned[word]) {
    learned[word] = {
      learnedAt: now,
      lastReview: now,
      reviewCount: 1,
    };
  } else {
    learned[word].lastReview = now;
    learned[word].reviewCount++;
  }
  await set(KEYS.LEARNED_WORDS, learned);
  await updateDailyProgress('wordsLearned');
  return learned[word];
}

// 检查单词是否已学
export async function isWordLearned(word) {
  const learned = await getLearnedWords();
  return !!learned[word];
}

// 获取已学单词数量
export async function getLearnedWordCount() {
  const learned = await getLearnedWords();
  return Object.keys(learned).length;
}

// ─── 收藏单词 ───

export async function getFavoriteWords() {
  return await get(KEYS.FAVORITE_WORDS, []);
}

export async function toggleFavoriteWord(word) {
  const favorites = await getFavoriteWords();
  const index = favorites.indexOf(word);
  if (index >= 0) {
    favorites.splice(index, 1);
  } else {
    favorites.push(word);
  }
  await set(KEYS.FAVORITE_WORDS, favorites);
  return index < 0; // 返回true表示已收藏
}

export async function isWordFavorite(word) {
  const favorites = await getFavoriteWords();
  return favorites.includes(word);
}

// ─── 单词卡片进度（记住上次看到第几张） ───

export async function getWordCardProgress(level) {
  const progress = await get(KEYS.WORD_PROGRESS, {});
  return progress[level] || { index: 0, date: null };
}

export async function setWordCardProgress(level, index) {
  const progress = await get(KEYS.WORD_PROGRESS, {});
  progress[level] = { index, date: new Date().toISOString() };
  await set(KEYS.WORD_PROGRESS, progress);
}

// ─── 做题记录 ───

export async function getExamHistory() {
  return await get(KEYS.EXAM_HISTORY, []);
}

export async function addExamRecord(record) {
  const history = await getExamHistory();
  history.unshift({
    ...record,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  });
  // 只保留最近100条记录
  if (history.length > 100) history.length = 100;
  await set(KEYS.EXAM_HISTORY, history);
  await updateDailyProgress('questionsAnswered', record.total || 0);
}

// ─── 语法掌握 ───

export async function getMasteredGrammar() {
  return await get(KEYS.GRAMMAR_MASTERED, []);
}

export async function markGrammarMastered(grammarPoint) {
  const mastered = await getMasteredGrammar();
  if (!mastered.includes(grammarPoint)) {
    mastered.push(grammarPoint);
    await set(KEYS.GRAMMAR_MASTERED, mastered);
  }
}

export async function isGrammarMastered(grammarPoint) {
  const mastered = await getMasteredGrammar();
  return mastered.includes(grammarPoint);
}

// ─── 连续学习天数 ───

export async function getStudyStreak() {
  const streak = await get(KEYS.STUDY_STREAK, { current: 0, longest: 0, lastDate: null });
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  // 检查是否连续
  if (streak.lastDate === today) {
    return streak;
  } else if (streak.lastDate === yesterday) {
    // 昨天学了，今天还没学，连续天数保持
    return streak;
  } else if (streak.lastDate && streak.lastDate < yesterday) {
    // 断了，重置
    streak.current = 0;
    await set(KEYS.STUDY_STREAK, streak);
  }
  return streak;
}

export async function updateStudyStreak() {
  const streak = await get(KEYS.STUDY_STREAK, { current: 0, longest: 0, lastDate: null });
  const today = new Date().toISOString().slice(0, 10);

  if (streak.lastDate === today) {
    return streak; // 今天已经记录过了
  }

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (streak.lastDate === yesterday) {
    streak.current++;
  } else {
    streak.current = 1;
  }
  streak.longest = Math.max(streak.longest, streak.current);
  streak.lastDate = today;
  await set(KEYS.STUDY_STREAK, streak);
  return streak;
}

// ─── 今日进度 ───

export async function getDailyProgress() {
  const today = new Date().toISOString().slice(0, 10);
  const progress = await get(KEYS.DAILY_PROGRESS, { date: today, wordsLearned: 0, questionsAnswered: 0 });
  // 如果不是今天的数据，重置
  if (progress.date !== today) {
    const newProgress = { date: today, wordsLearned: 0, questionsAnswered: 0 };
    await set(KEYS.DAILY_PROGRESS, newProgress);
    return newProgress;
  }
  return progress;
}

async function updateDailyProgress(field, increment = 1) {
  const today = new Date().toISOString().slice(0, 10);
  const progress = await get(KEYS.DAILY_PROGRESS, { date: today, wordsLearned: 0, questionsAnswered: 0 });
  if (progress.date !== today) {
    progress.date = today;
    progress.wordsLearned = 0;
    progress.questionsAnswered = 0;
  }
  progress[field] = (progress[field] || 0) + increment;
  await set(KEYS.DAILY_PROGRESS, progress);
  // 同时更新连续天数
  await updateStudyStreak();
}

// ─── 错题本 ───

export async function getMistakeBook() {
  return await get(KEYS.MISTAKE_BOOK, []);
}

export async function addMistake(mistake) {
  const mistakes = await getMistakeBook();
  mistakes.unshift({
    ...mistake,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  });
  if (mistakes.length > 200) mistakes.length = 200;
  await set(KEYS.MISTAKE_BOOK, mistakes);
}

export async function removeMistake(id) {
  const mistakes = await getMistakeBook();
  const filtered = mistakes.filter(m => m.id !== id);
  await set(KEYS.MISTAKE_BOOK, filtered);
}

export async function clearMistakeBook() {
  await set(KEYS.MISTAKE_BOOK, []);
}

// ─── 阅读记录 ───

export async function getReadingHistory() {
  return await get(KEYS.READING_HISTORY, []);
}

export async function markReadingCompleted(articleId, score) {
  const history = await getReadingHistory();
  const existing = history.find(h => h.id === articleId);
  if (existing) {
    existing.completedAt = new Date().toISOString();
    existing.score = Math.max(existing.score || 0, score || 0);
  } else {
    history.push({
      id: articleId,
      completedAt: new Date().toISOString(),
      score: score || 0,
    });
  }
  await set(KEYS.READING_HISTORY, history);
}

export async function isReadingCompleted(articleId) {
  const history = await getReadingHistory();
  return history.some(h => h.id === articleId);
}

// ─── 作文记录 ───

export async function getWritingHistory() {
  return await get(KEYS.WRITING_HISTORY, []);
}

export async function markWritingCompleted(topicId) {
  const history = await getWritingHistory();
  if (!history.some(h => h.id === topicId)) {
    history.push({
      id: topicId,
      completedAt: new Date().toISOString(),
    });
  }
  await set(KEYS.WRITING_HISTORY, history);
}

// ─── 学习计划 ───

export async function getPlanData() {
  return await get(KEYS.PLAN_DATA, null);
}

export async function savePlanData(plan) {
  await set(KEYS.PLAN_DATA, plan);
}

export async function updatePlanDay(day) {
  const plan = await getPlanData();
  if (plan) {
    if (!plan.completedDays) plan.completedDays = [];
    if (!plan.completedDays.includes(day)) {
      plan.completedDays.push(day);
    }
    plan.currentDay = day;
    await set(KEYS.PLAN_DATA, plan);
  }
}

// ─── AI 聊天历史 ───

export async function getChatHistoryList() {
  return await get(KEYS.CHAT_HISTORY, []);
}

export async function saveChatSession(session) {
  const list = await getChatHistoryList();
  const idx = list.findIndex(s => s.id === session.id);
  if (idx >= 0) {
    list[idx] = { ...session, updatedAt: new Date().toISOString() };
  } else {
    list.unshift({
      ...session,
      id: session.id || Date.now().toString(),
      updatedAt: new Date().toISOString(),
    });
  }
  // 最多保留 50 个会话
  if (list.length > 50) list.length = 50;
  await set(KEYS.CHAT_HISTORY, list);
  return list;
}

export async function deleteChatSession(sessionId) {
  const list = await getChatHistoryList();
  const filtered = list.filter(s => s.id !== sessionId);
  await set(KEYS.CHAT_HISTORY, filtered);
  return filtered;
}

export async function clearAllChatHistory() {
  await set(KEYS.CHAT_HISTORY, []);
}

// ─── 震动设置 ───

export async function getVibrationEnabled() {
  const val = await get(KEYS.VIBRATION, true);
  return val !== false; // 默认开启
}

export async function setVibrationEnabled(enabled) {
  await set(KEYS.VIBRATION, !!enabled);
}

// ─── 版本管理 ───

export async function getAppVersion() {
  return await get(KEYS.APP_VERSION, '0.0.0');
}

export async function setAppVersion(version) {
  await set(KEYS.APP_VERSION, version);
}

// ─── 综合统计 ───

export async function getFullStats() {
  const [learned, favorites, streak, daily, mistakes, examHistory] = await Promise.all([
    getLearnedWordCount(),
    getFavoriteWords(),
    getStudyStreak(),
    getDailyProgress(),
    getMistakeBook(),
    getExamHistory(),
  ]);

  const totalQuestions = examHistory.reduce((sum, e) => sum + (e.total || 0), 0);
  const totalCorrect = examHistory.reduce((sum, e) => sum + (e.correct || 0), 0);

  return {
    learnedWords: learned,
    favoriteWords: favorites.length,
    streak: streak.current,
    longestStreak: streak.longest,
    todayWords: daily.wordsLearned,
    todayQuestions: daily.questionsAnswered,
    mistakeCount: mistakes.length,
    totalQuestionsAnswered: totalQuestions,
    totalCorrect: totalCorrect,
    accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
  };
}

// ─── 数据导出/导入（备份功能） ───

export async function exportAllData() {
  const data = {};
  for (const [name, key] of Object.entries(KEYS)) {
    data[name] = await get(key);
  }
  return data;
}

export async function importAllData(data) {
  for (const [name, value] of Object.entries(data)) {
    if (KEYS[name] && value !== null) {
      await set(KEYS[name], value);
    }
  }
}

// ─── 清除所有用户数据（重置） ───

export async function clearAllUserData() {
  for (const key of Object.values(KEYS)) {
    await AsyncStorage.removeItem(key);
  }
}
