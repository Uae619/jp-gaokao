// 题库系统引擎 — 高考日语真题/模拟卷/日常训练
const gaokaoExams = require("../data/exams_gaokao.json");
const mockExams = require("../data/exams_mock.json");
const practiceQuestions = require("../data/exams_practice.json");

class ExamEngine {
  /** 获取高考真题 */
  getGaokaoReal(year = null, type = null) {
    let exams = gaokaoExams;
    if (year) exams = exams.filter((e) => e.year === year);
    if (type) exams = exams.filter((e) => e.section === type);

    return {
      type: "exam",
      exam_type: "高考真题",
      count: exams.length,
      papers: exams.map((e) => this._formatPaper(e)),
    };
  }

  /** 获取地方模拟卷 */
  getMockExams(region = null) {
    let exams = mockExams;
    if (region) exams = exams.filter((e) => e.region === region);

    return {
      type: "exam",
      exam_type: "地方模拟卷",
      count: exams.length,
      papers: exams.map((e) => this._formatPaper(e)),
    };
  }

  /** 获取日常训练题 */
  getPractice(grammarPoint = null, level = null, count = 10) {
    let pool = practiceQuestions;
    if (grammarPoint) {
      pool = pool.filter(
        (q) => q.grammar_point === grammarPoint
      );
    }
    if (level) pool = pool.filter((q) => q.level === level);

    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    return {
      type: "exam",
      exam_type: "日常训练",
      question_type: "选择题",
      title: grammarPoint
        ? `${grammarPoint} 专项训练`
        : "综合语法训练",
      count: selected.length,
      questions: selected.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
      })),
    };
  }

  /** 生成模拟考试 */
  generateMockTest(section = "日语知识运用") {
    const pool = practiceQuestions.filter((q) => q.section === section);
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const count = section === "日语知识运用" ? 40 : 15;
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));

    return {
      type: "exam",
      exam_type: "模拟测验",
      title: `${section} 模拟测试`,
      time_limit: section === "日语知识运用" ? 30 : 20,
      total_score:
        section === "日语知识运用" ? 40 : section === "听力" ? 30 : 50,
      questions: selected.map((q, i) => ({
        id: i + 1,
        question: q.question,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
      })),
    };
  }

  /** 获取错题推荐（基于错误语法点） */
  getMistakeReview(mistakePoints) {
    const related = practiceQuestions.filter((q) =>
      mistakePoints.some(
        (mp) =>
          q.grammar_point === mp ||
          (q.keywords && q.keywords.some((k) => mp.includes(k)))
      )
    );
    const shuffled = [...related].sort(() => 0.5 - Math.random());

    return {
      type: "exam",
      exam_type: "错题巩固",
      title: "错题知识点强化训练",
      count: Math.min(shuffled.length, 15),
      questions: shuffled.slice(0, 15).map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
        grammar_point: q.grammar_point,
      })),
    };
  }

  _formatPaper(paper) {
    return {
      year: paper.year,
      region: paper.region || "全国",
      section: paper.section,
      title: paper.title,
      source: paper.source,
      questions: paper.questions.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
      })),
    };
  }
}

module.exports = new ExamEngine();
