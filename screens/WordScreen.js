import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, TextInput, FlatList, Vibration } from 'react-native';
import { useTheme } from '../lib/theme-context';
import { useFocusEffect } from '@react-navigation/native';
import { RADIUS, RADIUS_SM, FONT } from '../theme';
import {
  markWordLearned, toggleFavoriteWord, getWordCardProgress,
  setWordCardProgress, getLearnedWords, getFavoriteWords,
  getVibrationEnabled,
} from '../storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import n5 from '../data/words_n5.json';
import n4 from '../data/words_n4.json';
import n3 from '../data/words_n3.json';
import n2 from '../data/words_n2.json';
import n1 from '../data/words_n1.json';
import junior from '../data/words_junior.json';
import senior from '../data/words_senior.json';
import seniorBook1 from '../data/words_senior_book1.json';

const ALL_WORDS = [...n5, ...n4, ...n3, ...n2, ...n1, ...junior, ...senior, ...seniorBook1];
const { width } = Dimensions.get('window');
const CARD_W = width - 48;
const CARD_H = 340;

const LEVELS = ['all', 'N5', 'N4', 'N3', 'N2', 'N1', '初中', '高中'];
const STORE_MODE = '@jp_gaokao/word_screen_mode';
const STORE_LEVEL = '@jp_gaokao/word_screen_level';

export default function WordScreen() {
  const { colors, shadows } = useTheme();
  const [mode, setMode] = useState('cards');
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [level, setLevel] = useState('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [learnedSet, setLearnedSet] = useState(new Set());
  const [favSet, setFavSet] = useState(new Set());
  const [vibEnabled, setVibEnabled] = useState(true);
  // 用 ref 跟踪最新值，避免 effect 重跑时覆盖用户选择
  const modeRef = useRef(mode);
  const levelRef = useRef(level);
  modeRef.current = mode;
  levelRef.current = level;

  // 进页面：恢复上次状态（只跑一次）
  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const savedMode = await AsyncStorage.getItem(STORE_MODE);
          const savedLevel = await AsyncStorage.getItem(STORE_LEVEL);
          if (savedMode) setMode(savedMode);
          if (savedLevel) {
            setLevel(savedLevel);
            const progress = await getWordCardProgress(savedLevel);
            if (progress.index > 0) setCardIndex(progress.index);
          }
        } catch (e) {}
        await loadStatus();
      })();
      // 离开页面：保存最新状态（用 ref 避免闭包过期）
      return () => {
        AsyncStorage.setItem(STORE_MODE, modeRef.current).catch(() => {});
        AsyncStorage.setItem(STORE_LEVEL, levelRef.current).catch(() => {});
      };
    }, [])  // 空依赖：只 focus/blur 时跑
  );

  useEffect(() => { getVibrationEnabled().then(v => setVibEnabled(v)); }, []);

  // 级别切换时重新加载已学/收藏状态
  useEffect(() => { loadStatus(); }, [level]);

  const filteredWords = level === 'all'
    ? ALL_WORDS
    : ALL_WORDS.filter(w => w.level === level || w.level === level.toUpperCase());

  const loadStatus = async () => {
    const lw = await getLearnedWords();
    setLearnedSet(new Set(Object.keys(lw)));
    const fv = await getFavoriteWords();
    setFavSet(new Set(fv));
    if (level !== 'all') {
      const progress = await getWordCardProgress(level);
      if (progress.index > 0 && progress.index < filteredWords.length) setCardIndex(progress.index);
    }
  };

  const doSearch = (q) => {
    setSearchQ(q);
    if (!q.trim()) { setSearchResults([]); return; }
    setSearchResults(ALL_WORDS.filter(w => w.word.includes(q) || w.kana.includes(q) || w.meaning.includes(q)).slice(0, 20));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.tabs}>
        {['cards', 'search', 'list'].map(m => (
          <TouchableOpacity key={m} style={[styles.tab, mode === m && { backgroundColor: colors.primary }]} onPress={() => setMode(m)}>
            <Text style={[styles.tabText, mode === m && { color: '#FFF' }]}>{m === 'cards' ? '卡片' : m === 'search' ? '搜索' : '列表'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.levelRow}>
        {LEVELS.map(l => (
          <TouchableOpacity key={l} style={[styles.levelBtn, level === l && { backgroundColor: colors.primary }]} onPress={() => { setLevel(l); setCardIndex(0); }}>
            <Text style={[styles.levelText, level === l && { color: '#FFF' }]}>{l === 'all' ? '全部' : l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === 'cards' && (
        <CardMode words={filteredWords} index={cardIndex} setIndex={setCardIndex} level={level}
          learnedSet={learnedSet} favSet={favSet}
          onLearned={(w) => { markWordLearned(w); setLearnedSet(prev => new Set([...prev, w])); }}
          onToggleFav={async (w) => {
            const isFav = await toggleFavoriteWord(w);
            setFavSet(prev => { const n = new Set(prev); if (isFav) n.add(w); else n.delete(w); return n; });
          }}
          vibEnabled={vibEnabled}
          colors={colors} shadows={shadows}
        />
      )}
      {mode === 'search' && <SearchMode query={searchQ} onChange={doSearch} results={searchResults} learnedSet={learnedSet} colors={colors} shadows={shadows} />}
      {mode === 'list' && <ListMode words={filteredWords} learnedSet={learnedSet} colors={colors} shadows={shadows} />}
    </View>
  );
}

function CardMode({ words, index, setIndex, level, learnedSet, favSet, onLearned, onToggleFav, vibEnabled, colors, shadows }) {
  const flipAnim = useRef(new Animated.Value(0)).current;
  const [flipped, setFlipped] = useState(false);
  const word = words[index] || words[0];

  useEffect(() => {
    if (level !== 'all' && index > 0) setWordCardProgress(level, index);
  }, [index, level]);

  const flipCard = () => {
    if (vibEnabled) Vibration.vibrate(10);
    Animated.spring(flipAnim, { toValue: flipped ? 0 : 1, friction: 8, tension: 10, useNativeDriver: true }).start();
    setFlipped(!flipped);
  };

  const frontDeg = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backDeg = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const frontOpacity = flipAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] });
  const backOpacity = flipAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0, 1] });

  if (!word) return <Text style={[styles.empty, { color: colors.textLight }]}>暂无单词</Text>;

  const isLearned = learnedSet.has(word.word);
  const isFav = favSet.has(word.word);

  return (
    <View style={styles.cardContainer}>
      <View style={styles.cardHeaderRow}>
        <Text style={[styles.cardCounter, { color: colors.textSecondary }]}>{index + 1} / {words.length}</Text>
        {isLearned && <Text style={{ color: colors.correct, fontWeight: '600' }}>已学</Text>}
      </View>

      <TouchableOpacity activeOpacity={0.95} onPress={flipCard}>
        <View style={[styles.flipWrap, { height: CARD_H }]}>
          <Animated.View style={[styles.cardFace, styles.cardFront, { backgroundColor: colors.cardBg, ...shadows, transform: [{ rotateY: frontDeg }], opacity: frontOpacity }]}>
            <Text style={[styles.jpWord, { color: colors.primary }]}>{word.word}</Text>
            <Text style={[styles.kana, { color: colors.textSecondary }]}>{word.kana}</Text>
            <Text style={[styles.tapHint, { color: colors.textLight }]}>点击翻转查看释义</Text>
          </Animated.View>
          <Animated.View style={[styles.cardFace, styles.cardBack, { backgroundColor: colors.cardBg, ...shadows, transform: [{ rotateY: backDeg }], opacity: backOpacity }]}>
            <Text style={[styles.meaning, { color: colors.text }]}>{word.meaning}</Text>
            <Text style={[styles.pos, { color: colors.textSecondary }]}>{word.part_of_speech}</Text>
            <Text style={[styles.levelBadge, { color: colors.primary, backgroundColor: colors.primaryLight + '30' }]}>{word.level}</Text>
            {word.examples && word.examples[0] && (
              <View style={styles.exampleBox}>
                <Text style={[styles.exJp, { color: colors.text }]}>{word.examples[0].jp}</Text>
                <Text style={[styles.exCn, { color: colors.textSecondary }]}>{word.examples[0].cn}</Text>
              </View>
            )}
            {word.memory_tip && <Text style={{ color: colors.accent, fontSize: FONT.xs, marginTop: 8, fontStyle: 'italic' }}>{word.memory_tip}</Text>}
          </Animated.View>
        </View>
      </TouchableOpacity>

      <View style={styles.navRow}>
        <TouchableOpacity style={[styles.navBtn, { backgroundColor: colors.cardBg, ...shadows }]} onPress={() => { setFlipped(false); flipAnim.setValue(0); setIndex((index - 1 + words.length) % words.length); }}>
          <Text style={[styles.navBtnText, { color: colors.text }]}>◀ 上一个</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, { backgroundColor: isFav ? colors.accent : colors.cardBg, ...shadows }]} onPress={() => onToggleFav(word.word)}>
          <Text style={[styles.navBtnText, { color: isFav ? '#FFF' : colors.text }]}>{isFav ? '已收藏' : '收藏'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, { backgroundColor: colors.primary }]} onPress={() => { setFlipped(false); flipAnim.setValue(0); setIndex((index + 1) % words.length); if (word) onLearned(word.word); }}>
          <Text style={[styles.navBtnText, { color: '#FFF' }]}>下一个 ▶</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function SearchMode({ query, onChange, results, learnedSet, colors, shadows }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchBar}>
        <TextInput style={[styles.searchInput, { backgroundColor: colors.cardBg, color: colors.text, borderColor: colors.border }]} placeholder="搜索单词 / 假名 / 中文…" placeholderTextColor={colors.textLight} value={query} onChangeText={onChange} />
      </View>
      <FlatList data={results} keyExtractor={(item, i) => item.word + i}
        renderItem={({ item }) => (
          <View style={[styles.listItem, { backgroundColor: colors.cardBg, ...shadows }]}>
            <View style={styles.listItemLeft}>
              <Text style={[styles.listWord, { color: colors.text }]}>{item.word} {learnedSet.has(item.word) ? '(已学)' : ''}</Text>
              <Text style={[styles.listKana, { color: colors.textSecondary }]}>{item.kana}</Text>
            </View>
            <View style={styles.listItemRight}>
              <Text style={[styles.listMeaning, { color: colors.text }]}>{item.meaning}</Text>
              <Text style={[styles.listLevel, { color: colors.primary }]}>{item.level}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textLight }]}>{query ? '未找到匹配单词' : '输入关键词开始搜索'}</Text>} />
    </View>
  );
}

function ListMode({ words, learnedSet, colors, shadows }) {
  return (
    <FlatList data={words} keyExtractor={(item, i) => item.word + i}
      renderItem={({ item }) => (
        <View style={[styles.listItem, { backgroundColor: colors.cardBg, ...shadows }]}>
          <View style={styles.listItemLeft}>
            <Text style={[styles.listWord, { color: colors.text }]}>{item.word} {learnedSet.has(item.word) ? '(已学)' : ''}</Text>
            <Text style={[styles.listKana, { color: colors.textSecondary }]}>{item.kana}</Text>
          </View>
          <View style={styles.listItemRight}>
            <Text style={[styles.listMeaning, { color: colors.text }]}>{item.meaning}</Text>
            <Text style={[styles.listLevel, { color: colors.primary }]}>{item.level}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={[styles.empty, { color: colors.textLight }]}>暂无单词</Text>} />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50 },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: RADIUS, backgroundColor: '#FFF', alignItems: 'center' },
  tabText: { fontSize: FONT.sm, fontWeight: '600', color: '#64748B' },
  levelRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginTop: 10, gap: 6 },
  levelBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14, backgroundColor: '#FFF' },
  levelText: { fontSize: FONT.xs, fontWeight: '600', color: '#64748B' },
  cardContainer: { flex: 1, alignItems: 'center', paddingTop: 16 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  cardCounter: { fontSize: FONT.sm },
  flipWrap: { width: CARD_W },
  cardFace: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: CARD_H, borderRadius: RADIUS, padding: 24,
    alignItems: 'center', justifyContent: 'center',
    backfaceVisibility: 'hidden',
  },
  cardFront: {},
  cardBack: {},
  jpWord: { fontSize: 36, fontWeight: '700' },
  kana: { fontSize: FONT.lg, marginTop: 8 },
  tapHint: { fontSize: FONT.xs, marginTop: 20 },
  meaning: { fontSize: FONT.xxl, fontWeight: '700' },
  pos: { fontSize: FONT.sm, marginTop: 8 },
  levelBadge: { fontSize: FONT.xs, marginTop: 8, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  exampleBox: { marginTop: 14, alignItems: 'center' },
  exJp: { fontSize: FONT.sm, textAlign: 'center' },
  exCn: { fontSize: FONT.xs, marginTop: 4, textAlign: 'center' },
  navRow: { flexDirection: 'row', marginTop: 20, gap: 8 },
  navBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: RADIUS_SM },
  navBtnText: { fontSize: FONT.sm, fontWeight: '600' },
  searchBar: { paddingHorizontal: 16, paddingVertical: 12 },
  searchInput: { borderRadius: RADIUS_SM, paddingHorizontal: 16, paddingVertical: 12, fontSize: FONT.md, borderWidth: 1 },
  listItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16, marginVertical: 4, padding: 16, borderRadius: RADIUS_SM,
  },
  listItemLeft: { flex: 1 },
  listItemRight: { alignItems: 'flex-end' },
  listWord: { fontSize: FONT.lg, fontWeight: '600' },
  listKana: { fontSize: FONT.sm, marginTop: 2 },
  listMeaning: { fontSize: FONT.md },
  listLevel: { fontSize: FONT.xs, marginTop: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: FONT.md },
});
