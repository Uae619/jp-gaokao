// 单词学习 & 查询引擎
const n5Words = require("../data/words_n5.json");
const n4Words = require("../data/words_n4.json");
const n3Words = require("../data/words_n3.json");

const ALL_WORDS = [...n5Words, ...n4Words, ...n3Words];

class WordEngine {
  constructor() {
    this.wordMap = {};
    for (const w of ALL_WORDS) {
      this.wordMap[w.word] = w;
      this.wordMap[w.kana] = w;
      if (w.meaning) {
        // 支持中文反查
        const meanings = w.meaning.split(/[,，;；、]/);
        for (const m of meanings) {
          const key = m.trim();
          if (key && !this.wordMap[key]) {
            this.wordMap[key] = w;
          }
        }
      }
    }
  }

  /** 按单词/假名/中文查询 */
  lookup(query) {
    const q = query.trim();
    // 精确匹配
    if (this.wordMap[q]) {
      return this._formatLookup(this.wordMap[q], q);
    }
    // 模糊匹配
    const candidates = ALL_WORDS.filter(
      (w) =>
        w.word.includes(q) ||
        w.kana.includes(q) ||
        w.meaning.includes(q)
    ).slice(0, 10);

    if (candidates.length === 0) {
      return {
        type: "lookup",
        query: q,
        result: null,
        suggestions: ["请尝试输入日语单词、假名或中文释义"],
      };
    }
    if (candidates.length === 1) {
      return this._formatLookup(candidates[0], q);
    }
    return {
      type: "lookup",
      query: q,
      matches: candidates.map((w) => this._formatLookup(w, q)),
      count: candidates.length,
    };
  }

  _formatLookup(word, query) {
    return {
      type: "lookup",
      query,
      result: {
        jp: word.word,
        kana: word.kana,
        meaning: word.meaning,
        level: word.level,
        part_of_speech: word.part_of_speech,
        examples: word.examples || [],
        collocations: word.collocations || [],
        memory_tip: word.memory_tip || null,
        related_grammar: word.related_grammar || [],
      },
    };
  }

  /** 获取单词卡片（带完整学习信息） */
  getWordCard(wordKey) {
    const word = this.wordMap[wordKey] || ALL_WORDS.find((w) => w.word === wordKey);
    if (!word) return { type: "word", error: "单词未找到" };

    return {
      type: "word",
      word: word.word,
      kana: word.kana,
      meaning: word.meaning,
      level: word.level,
      part_of_speech: word.part_of_speech,
      examples: word.examples || [],
      memory_tip: word.memory_tip || null,
      conjugations: word.conjugations || null,
      antonyms: word.antonyms || [],
      synonyms: word.synonyms || [],
      related_grammar: word.related_grammar || [],
    };
  }

  /** 按等级获取单词列表 */
  getWordsByLevel(level, offset = 0, limit = 20) {
    const pool = ALL_WORDS.filter((w) => w.level === level);
    const slice = pool.slice(offset, offset + limit);
    return {
      type: "word_list",
      level,
      total: pool.length,
      offset,
      limit,
      words: slice.map((w) => ({
        jp: w.word,
        kana: w.kana,
        meaning: w.meaning,
        part_of_speech: w.part_of_speech,
      })),
    };
  }

  /** 获取每日单词 */
  getDailyWords(count = 10, level = null) {
    const pool = level
      ? ALL_WORDS.filter((w) => w.level === level)
      : ALL_WORDS;
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    return {
      type: "daily_words",
      date: new Date().toISOString().slice(0, 10),
      count: selected.length,
      words: selected.map((w) => ({
        jp: w.word,
        kana: w.kana,
        meaning: w.meaning,
        level: w.level,
        examples: w.examples ? w.examples.slice(0, 1) : [],
      })),
    };
  }

  /** 搜索单词（支持前缀/包含匹配） */
  search(keyword, level = null) {
    const pool = level
      ? ALL_WORDS.filter((w) => w.level === level)
      : ALL_WORDS;

    const q = keyword.trim().toLowerCase();
    const results = pool
      .filter(
        (w) =>
          w.word.includes(q) ||
          w.kana.includes(q) ||
          w.meaning.includes(q)
      )
      .slice(0, 30);

    return {
      type: "search",
      keyword,
      count: results.length,
      results: results.map((w) => ({
        jp: w.word,
        kana: w.kana,
        meaning: w.meaning,
        level: w.level,
      })),
    };
  }
}

module.exports = new WordEngine();
