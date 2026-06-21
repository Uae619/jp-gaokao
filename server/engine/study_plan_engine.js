// 学习计划生成引擎 — 艾宾浩斯复习节奏
const { EBBINGHAUS_INTERVALS } = require("../config/constants");

class StudyPlanEngine {
  /** 生成 N 天学习计划 */
  generate(days = 30, targetLevel = "N3", dailyMinutes = 60) {
    const plan = {
      type: "study_plan",
      days,
      target_level: targetLevel,
      daily_minutes: dailyMinutes,
      generated_at: new Date().toISOString(),
      overview: this._getOverview(days, targetLevel),
      phases: this._buildPhases(days, targetLevel),
      schedule: [],
    };

    // 按天生成详细计划
    for (let d = 1; d <= days; d++) {
      plan.schedule.push(this._buildDailyPlan(d, days, targetLevel, dailyMinutes));
    }

    return plan;
  }

  _getOverview(days, targetLevel) {
    const dailyNewWords = days <= 7 ? 15 : days <= 30 ? 10 : 8;
    const dailyGrammar = days <= 7 ? 3 : days <= 30 ? 2 : 1;
    const estimatedWords = dailyNewWords * Math.floor(days * 0.75); // 考虑复习日

    return {
      total_days: days,
      target_level: targetLevel,
      estimated_new_words: estimatedWords,
      estimated_grammar_points: dailyGrammar * Math.floor(days * 0.8),
      daily_routine: `${dailyNewWords}个新词 + ${dailyGrammar}个语法点 + 练习`,
      review_method: "艾宾浩斯遗忘曲线",
      review_intervals: EBBINGHAUS_INTERVALS.map((d) => `第${d}天`).join(" → "),
    };
  }

  _buildPhases(days, targetLevel) {
    const phases = [];
    if (days >= 7) {
      phases.push({
        phase: 1,
        days: `第1-7天`,
        focus: "N5基础词汇和基本语法",
        goal: "掌握基本问候、数字、时间、动词ます形",
        daily_workload: "15个新词 + 3个语法点 + 10道练习题",
      });
    }
    if (days >= 30) {
      phases.push({
        phase: 2,
        days: `第8-21天`,
        focus: "N4进阶语法和阅读入门",
        goal: "掌握て形・た形・ない形，能读懂200字短文",
        daily_workload: "10个新词 + 2个语法点 + 1篇阅读 + 10道练习题",
      });
      phases.push({
        phase: 3,
        days: `第22-30天`,
        focus: "N3高考核心语法和完形填空",
        goal: "掌握使役・被动・敬语，完形正确率60%+",
        daily_workload: "8个新词 + 2个语法点 + 1篇阅读 + 15道练习题",
      });
    }
    if (days >= 90) {
      phases.push({
        phase: 4,
        days: `第31-60天`,
        focus: "高考真题训练 + 听力强化",
        goal: "真题正确率70%+，听力15/15",
        daily_workload: "8个新词 + 1个语法点 + 1套真题 + 听力训练",
      });
      phases.push({
        phase: 5,
        days: `第61-90天`,
        focus: "冲刺模拟 + 作文训练",
        goal: "模拟卷130+，作文25+",
        daily_workload: "复习 + 1套模拟卷 + 1篇作文 + 错题回顾",
      });
    }
    return phases;
  }

  _buildDailyPlan(day, totalDays, targetLevel, dailyMinutes) {
    const isReviewDay = EBBINGHAUS_INTERVALS.some(
      (interval) => interval > 0 && (day - interval) > 0 && day % interval === 0
    );

    const newWords = dailyMinutes >= 90 ? 15 : dailyMinutes >= 60 ? 10 : 8;
    const grammarPoints = dailyMinutes >= 90 ? 3 : 2;
    const practiceQuestions = dailyMinutes >= 90 ? 15 : 10;

    return {
      day,
      is_review_day: isReviewDay,
      tasks: [
        {
          task: "单词学习",
          type: "word",
          description: `学习${newWords}个新单词`,
          duration_minutes: Math.round(dailyMinutes * 0.3),
          review_count: isReviewDay ? Math.round(newWords * 0.5) : 0,
        },
        {
          task: "语法学习",
          type: "grammar",
          description: `学习${grammarPoints}个语法点`,
          duration_minutes: Math.round(dailyMinutes * 0.25),
        },
        {
          task: "练习巩固",
          type: "practice",
          description: `完成${practiceQuestions}道语法选择题`,
          duration_minutes: Math.round(dailyMinutes * 0.25),
        },
        {
          task: "阅读/复习",
          type: "reading_or_review",
          description:
            day % 3 === 0
              ? "完成1篇阅读理解"
              : "复习之前学过的单词和语法",
          duration_minutes: Math.round(dailyMinutes * 0.2),
        },
      ],
      total_minutes: dailyMinutes,
    };
  }

  /** 获取艾宾浩斯复习提醒 */
  getReviewSchedule(startDate, items) {
    const schedule = [];
    for (const interval of EBBINGHAUS_INTERVALS) {
      if (interval === 0) continue;
      const reviewDate = new Date(startDate);
      reviewDate.setDate(reviewDate.getDate() + interval);
      schedule.push({
        interval_day: interval,
        review_date: reviewDate.toISOString().slice(0, 10),
        items_to_review: items.length,
        items: items.map((item) => ({
          type: item.type,
          content: item.content,
          learned_on: startDate.toISOString().slice(0, 10),
        })),
      });
    }
    return {
      type: "review_schedule",
      start_date: startDate.toISOString().slice(0, 10),
      schedule,
    };
  }
}

module.exports = new StudyPlanEngine();
