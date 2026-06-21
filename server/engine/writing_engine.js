// 作文生成与解析引擎
const writingTopics = require("../data/writing_topics.json");

class WritingEngine {
  /** 获取作文题目列表 */
  getTopics(category = null) {
    let topics = writingTopics;
    if (category) topics = topics.filter((t) => t.category === category);

    return {
      type: "writing_topics",
      count: topics.length,
      topics: topics.map((t) => ({
        id: t.id,
        topic: t.topic,
        category: t.category,
        difficulty: t.difficulty,
        requirements: t.requirements,
      })),
    };
  }

  /** 获取单道作文题（含范文和解析） */
  getTopic(id) {
    const topic = writingTopics.find((t) => t.id === id);
    if (!topic) return { type: "writing", error: "题目未找到" };

    return {
      type: "writing",
      id: topic.id,
      topic: topic.topic,
      category: topic.category,
      difficulty: topic.difficulty,
      requirements: topic.requirements,
      sample: topic.sample,
      sample_cn: topic.sample_cn || null,
      grammar_points: topic.grammar_points || [],
      useful_expressions: topic.useful_expressions || [],
      scoring_guide: topic.scoring_guide || {
        content: "内容是否切题、充实（0-10分）",
        grammar: "语法使用是否准确、丰富（0-8分）",
        vocabulary: "词汇运用是否恰当（0-6分）",
        structure: "文章结构是否清晰（0-6分）",
      },
      common_mistakes: topic.common_mistakes || [],
    };
  }

  /** 生成作文题目（随机） */
  generatePrompt(difficulty = null) {
    let pool = writingTopics;
    if (difficulty) pool = pool.filter((t) => t.difficulty === difficulty);

    const topic = pool[Math.floor(Math.random() * pool.length)];
    return {
      type: "writing_prompt",
      topic: topic.topic,
      requirements: topic.requirements,
      time_suggestion: "30分钟",
      word_count: "300-350字",
      tips: [
        "先用思维导图列出要点",
        "确保使用です・ます体",
        "检查时态是否一致",
        "留出5分钟检查语法错误",
      ],
    };
  }

  /** 获取分类列表 */
  getCategories() {
    const categories = {};
    for (const t of writingTopics) {
      if (!categories[t.category]) {
        categories[t.category] = { count: 0, topics: [] };
      }
      categories[t.category].count++;
      categories[t.category].topics.push(t.topic);
    }
    return {
      type: "writing_categories",
      categories,
    };
  }
}

module.exports = new WritingEngine();
