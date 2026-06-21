// 阅读理解引擎
const readings = require("../data/readings.json");

class ReadingEngine {
  /** 获取阅读文章列表 */
  getList(level = null, source = null, offset = 0, limit = 10) {
    let pool = readings;
    if (level) pool = pool.filter((r) => r.level === level);
    if (source) pool = pool.filter((r) => r.source === source);

    const slice = pool.slice(offset, offset + limit);
    return {
      type: "reading_list",
      total: pool.length,
      offset,
      limit,
      articles: slice.map((r) => ({
        id: r.id,
        title: r.title,
        source: r.source,
        level: r.level,
        word_count: r.passage.length,
        difficulty: r.difficulty || "中等",
        tags: r.tags || [],
      })),
    };
  }

  /** 获取单篇阅读（含题目） */
  getArticle(id) {
    const article = readings.find((r) => r.id === id);
    if (!article) return { type: "reading", error: "文章未找到" };

    return {
      type: "reading",
      id: article.id,
      title: article.title,
      source: article.source,
      passage: article.passage,
      passage_cn: article.passage_cn || null,
      vocabulary: article.vocabulary || [],
      questions: article.questions.map((q) => ({
        question: q.question,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
      })),
      grammar_notes: article.grammar_notes || [],
    };
  }

  /** 生成阅读训练（随机抽取） */
  generateTraining(level = "N4", count = 3) {
    const pool = readings.filter((r) => r.level === level || level === "all");
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    return {
      type: "reading_training",
      title: "阅读理解训练",
      time_suggestion: `${count * 15}分钟`,
      articles: selected.map((r) => ({
        id: r.id,
        title: r.title,
        passage: r.passage,
        questions: r.questions.map((q) => ({
          question: q.question,
          options: q.options,
          answer: q.answer,
          explanation: q.explanation,
        })),
      })),
    };
  }

  /** 按标签筛选 */
  getByTag(tag) {
    const filtered = readings.filter((r) => r.tags && r.tags.includes(tag));
    return {
      type: "reading_list",
      tag,
      total: filtered.length,
      articles: filtered.map((r) => ({
        id: r.id,
        title: r.title,
        source: r.source,
        level: r.level,
        passage: r.passage,
        questions: r.questions,
      })),
    };
  }
}

module.exports = new ReadingEngine();
