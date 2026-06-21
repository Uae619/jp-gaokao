// 语法讲解引擎
const grammarData = require("../data/grammar.json");

class GrammarEngine {
  constructor() {
    this.grammarMap = {};
    for (const g of grammarData) {
      this.grammarMap[g.grammar_point] = g;
      // 支持中文名查询
      if (g.cn_name) {
        this.grammarMap[g.cn_name] = g;
      }
    }
  }

  /** 查询语法点 */
  lookup(query) {
    const q = query.trim();
    if (this.grammarMap[q]) {
      return this._formatGrammar(this.grammarMap[q]);
    }

    // 模糊匹配
    const candidates = grammarData.filter(
      (g) =>
        g.grammar_point.includes(q) ||
        (g.cn_name && g.cn_name.includes(q)) ||
        g.meaning.includes(q) ||
        (g.keywords && g.keywords.some((k) => q.includes(k)))
    );

    if (candidates.length === 0) {
      return {
        type: "grammar_lookup",
        query: q,
        result: null,
        suggestions: ["〜て", "〜た", "〜ない", "〜ば", "〜よう"],
      };
    }
    if (candidates.length === 1) {
      return this._formatGrammar(candidates[0]);
    }
    return {
      type: "grammar_lookup",
      query: q,
      matches: candidates.map((g) => this._summary(g)),
      count: candidates.length,
    };
  }

  _formatGrammar(g) {
    return {
      type: "grammar",
      grammar_point: g.grammar_point,
      cn_name: g.cn_name || null,
      meaning: g.meaning,
      level: g.level,
      structure: g.structure,
      explanation: g.explanation || "",
      examples: g.examples || [],
      mistakes: g.mistakes || null,
      compare_with: g.compare_with || [],
      related_grammar: g.related_grammar || [],
      practice_questions: g.practice_questions || [],
    };
  }

  _summary(g) {
    return {
      grammar_point: g.grammar_point,
      cn_name: g.cn_name || null,
      meaning: g.meaning,
      level: g.level,
    };
  }

  /** 按等级获取语法列表 */
  getByLevel(level) {
    const list = grammarData.filter((g) => g.level === level);
    return {
      type: "grammar_list",
      level,
      total: list.length,
      items: list.map((g) => this._summary(g)),
    };
  }

  /** 获取所有语法点概览 */
  getAllOverview() {
    const byLevel = {};
    for (const g of grammarData) {
      if (!byLevel[g.level]) byLevel[g.level] = [];
      byLevel[g.level].push(this._summary(g));
    }
    return {
      type: "grammar_overview",
      levels: byLevel,
      total: grammarData.length,
    };
  }

  /** 根据关键词搜索相关语法 */
  searchByKeyword(keyword) {
    const q = keyword.trim();
    const results = grammarData.filter(
      (g) =>
        g.grammar_point.includes(q) ||
        g.meaning.includes(q) ||
        (g.keywords && g.keywords.some((k) => k.includes(q)))
    );
    return {
      type: "grammar_search",
      keyword: q,
      count: results.length,
      results: results.map((g) => this._summary(g)),
    };
  }
}

module.exports = new GrammarEngine();
