// 高考日语学习引擎 — 全局常量配置
module.exports = {
  // 难度等级
  LEVELS: {
    N5: { label: "N5", cn: "入门", wordCount: 800, grammarCount: 60 },
    N4: { label: "N4", cn: "基础", wordCount: 700, grammarCount: 80 },
    N3: { label: "N3", cn: "高考核心", wordCount: 900, grammarCount: 90 },
  },

  // 高考日语相关信息
  GAOKAO: {
    totalScore: 150,
    sections: [
      { name: "听力", score: 30, questions: 15 },
      { name: "日语知识运用", score: 40, questions: 40 },
      { name: "阅读理解", score: 50, questions: 20 },
      { name: "作文", score: 30, questions: 1 },
    ],
    examTime: 120, // 分钟
  },

  // 词性分类
  PARTS_OF_SPEECH: {
    VERB_G1: "一类动词（五段）",
    VERB_G2: "二类动词（一段）",
    VERB_G3: "三类动词（サ变/カ变）",
    ADJ_I: "一类形容词（い形容词）",
    ADJ_NA: "二类形容词（な形容词）",
    NOUN: "名词",
    ADVERB: "副词",
    CONJUNCTION: "接续词",
    PARTICLE: "助词",
    AUXILIARY: "助动词",
  },

  // UI 主题 — 鸿蒙7.0风格
  THEME: {
    name: "HarmonyOS 7.0",
    colors: {
      primary: "#6C5CE7",
      primaryLight: "#A29BFE",
      secondary: "#00CEC9",
      accent: "#FD79A8",
      background: "#F8F9FE",
      surface: "rgba(255,255,255,0.72)",
      glass: "rgba(255,255,255,0.55)",
      text: "#2D3436",
      textSecondary: "#636E72",
      error: "#E17055",
      correct: "#00B894",
      warning: "#FDCB6E",
    },
    borderRadius: 24,
    shadow: "0 4px 24px rgba(108,92,231,0.10)",
    blur: "blur(20px)",
    animation: {
      fast: "0.2s",
      normal: "0.3s",
      slow: "0.4s",
      spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
  },

  // 艾宾浩斯复习间隔（天）
  EBBINGHAUS_INTERVALS: [0, 1, 2, 4, 7, 15, 30, 90, 180],
};
