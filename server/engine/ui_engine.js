// UI 结构生成引擎 — HarmonyOS 7.0 风格
const { THEME } = require("../config/constants");

class UIEngine {
  /** 首页 UI 结构 */
  getHomeScreen(userName = "同学", stats = null) {
    const defaultStats = {
      streak: 0,
      todayWords: 0,
      todayGoal: 10,
      totalWords: 0,
      accuracy: 0,
    };
    const s = { ...defaultStats, ...stats };

    return {
      ui: "home",
      style: "harmony_os_7",
      theme: {
        gradient: `linear-gradient(135deg, ${THEME.colors.primary}, #a29bfe)`,
        borderRadius: THEME.borderRadius,
        glassBg: THEME.colors.glass,
        glassBlur: THEME.blur,
      },
      header: {
        greeting: `こんにちは、${userName}さん`,
        subtitle: "今日も一緒に頑張りましょう！",
        avatar_emoji: "🦊",
      },
      components: [
        {
          id: "progress_card",
          type: "card",
          style: "glass_progress",
          title: "今日の学習",
          data: {
            streak_days: s.streak,
            words_learned: s.todayWords,
            daily_goal: s.todayGoal,
            progress_percent: Math.round(
              (s.todayWords / s.todayGoal) * 100
            ),
          },
          animation: "fadeIn 0.3s ease",
        },
        {
          id: "word_entry",
          type: "entry_card",
          icon: "📘",
          title: "单词学习",
          subtitle: `${s.totalWords} 个单词已掌握`,
          route: "/words",
          gradient: `linear-gradient(135deg, ${THEME.colors.primary}, ${THEME.colors.primaryLight})`,
        },
        {
          id: "grammar_entry",
          type: "entry_card",
          icon: "📝",
          title: "语法讲解",
          subtitle: "N5〜N3 系统语法",
          route: "/grammar",
          gradient: `linear-gradient(135deg, ${THEME.colors.secondary}, #55efc4)`,
        },
        {
          id: "exam_entry",
          type: "entry_card",
          icon: "📋",
          title: "题库系统",
          subtitle: "高考真题 + 模拟卷",
          route: "/exam",
          gradient: `linear-gradient(135deg, ${THEME.colors.accent}, #fab1a0)`,
        },
        {
          id: "mistake_book",
          type: "entry_card",
          icon: "📕",
          title: "错题本",
          subtitle: "温故而知新",
          route: "/mistakes",
          gradient: `linear-gradient(135deg, #e17055, ${THEME.colors.warning})`,
        },
        {
          id: "reading_entry",
          type: "entry_card",
          icon: "📖",
          title: "阅读理解",
          subtitle: "NHK Easy + 真题阅读",
          route: "/reading",
          gradient: `linear-gradient(135deg, #6c5ce7, #74b9ff)`,
        },
      ],
      bottom_nav: [
        { icon: "🏠", label: "首页", route: "/", active: true },
        { icon: "📘", label: "单词", route: "/words", active: false },
        { icon: "📋", label: "题库", route: "/exam", active: false },
        { icon: "👤", label: "我的", route: "/profile", active: false },
      ],
    };
  }

  /** 单词卡片页 UI */
  getWordCardScreen(words) {
    return {
      ui: "word_card",
      style: "harmony_os_7",
      layout: {
        type: "horizontal_swipe",
        card_style: "flip",
        card_width: "85vw",
        card_height: "60vh",
        spacing: 16,
      },
      animations: {
        flip: {
          duration: "0.3s",
          easing: THEME.animation.spring,
          perspective: "800px",
        },
        swipe: {
          type: "spring",
          stiffness: 300,
          damping: 30,
        },
        favorite: {
          type: "heart_burst",
          duration: "0.4s",
          scale: [1, 1.4, 1],
        },
      },
      card_front: {
        content: ["{word}", "{kana}"],
        fontSize: "32px",
        showHint: "点击翻转查看释义",
      },
      card_back: {
        content: ["{meaning}", "{part_of_speech}", "{examples}"],
        fontSize: "20px",
      },
      actions: {
        left_swipe: "不认识 — 加入复习列表",
        right_swipe: "已掌握 — 加入已学列表",
        tap: "翻转卡片",
        long_press: "收藏 ♥",
      },
      progress: {
        current: "{current_index}",
        total: "{total_count}",
        bar_style: "gradient_blue_purple",
      },
      words: words || [],
    };
  }

  /** 题库页 UI */
  getExamScreen() {
    return {
      ui: "exam",
      style: "harmony_os_7",
      layout: {
        type: "single_question_scroll",
        question_font: "18px",
        option_font: "16px",
        option_spacing: 12,
        option_height: 52,
        option_borderRadius: THEME.borderRadius,
      },
      colors: {
        option_default: THEME.colors.surface,
        option_selected: THEME.colors.primaryLight,
        option_correct: THEME.colors.correct,
        option_wrong: THEME.colors.error,
      },
      animations: {
        select_option: {
          type: "scale_bounce",
          duration: "0.2s",
          easing: THEME.animation.spring,
        },
        show_answer: {
          correct: {
            type: "ripple_green",
            icon: "✅",
            duration: "0.4s",
            description: "绿色波纹扩散",
          },
          wrong: {
            type: "shake_red",
            icon: "❌",
            duration: "0.3s",
            description: "红色水平震动",
            intensity: 4,
          },
        },
        expand_explanation: {
          type: "slide_down + fadeIn",
          duration: "0.3s",
        },
      },
      components: [
        {
          id: "question_counter",
          type: "progress_indicator",
          format: "第 {n} / {total} 题",
          style: "text_center_secondary",
        },
        {
          id: "question_text",
          type: "text_block",
          highlight_particles: true,
          highlight_grammar: true,
        },
        {
          id: "option_list",
          type: "option_buttons",
          layout: "vertical_2x2",
          tap_feedback: "spring_scale",
        },
        {
          id: "explanation_panel",
          type: "expandable_card",
          initial_state: "collapsed",
          expand_on: "after_answer",
          content: ["正确答案", "解析", "语法点链接"],
        },
      ],
    };
  }

  /** 阅读页 UI */
  getReadingScreen() {
    return {
      ui: "reading",
      style: "harmony_os_7",
      layout: {
        type: "magazine",
        passage_font: "17px",
        line_height: 1.8,
        padding: "20px",
        paragraph_spacing: 16,
      },
      features: {
        word_highlight: {
          enabled: true,
          highlight_color: THEME.colors.warning,
          opacity: 0.3,
          on_tap: "弹出单词释义弹窗",
        },
        grammar_underline: {
          enabled: true,
          underline_style: "dashed",
          color: THEME.colors.primary,
          on_tap: "弹出语法讲解",
        },
      },
      popup_card: {
        style: "glass_bottom_sheet",
        animation: "slideUp 0.3s ease",
        borderRadius: "24px 24px 0 0",
        content: ["单词/语法信息", "例句", "加入生词本按钮"],
      },
      questions_section: {
        position: "after_passage",
        style: "collapsible_accordion",
        reveal: "tap_to_show_answer",
      },
    };
  }

  /** 语法页 UI */
  getGrammarScreen() {
    return {
      ui: "grammar_detail",
      style: "harmony_os_7",
      layout: {
        type: "scrollable_detail",
        sections: [
          { id: "grammar_title", type: "header_large" },
          { id: "meaning_card", type: "glass_card" },
          { id: "structure_card", type: "code_block" },
          { id: "examples_list", type: "numbered_cards" },
          { id: "mistakes_warning", type: "alert_card", color: "amber" },
          { id: "compare_section", type: "comparison_table" },
          { id: "practice_button", type: "cta_button" },
        ],
      },
      actions: {
        favorite: { icon: "⭐", animation: "star_burst" },
        share: { icon: "📤" },
        practice: { label: "做相关练习题", route: "/exam?grammar={id}" },
      },
    };
  }

  /** 动效规则集合 */
  getAnimationRules() {
    return {
      type: "animation_spec",
      style: "harmony_os_7",
      rules: [
        {
          name: "page_enter",
          type: "fade + slide_up",
          duration: "0.3s",
          easing: "ease-out",
          distance: "20px",
        },
        {
          name: "card_appear",
          type: "fade + scale",
          duration: "0.35s",
          easing: THEME.animation.spring,
          stagger: "0.05s", // 卡片依次出现
        },
        {
          name: "tap_feedback",
          type: "spring_scale",
          scale: [1, 0.95, 1],
          duration: "0.2s",
        },
        {
          name: "correct_answer",
          type: "ripple_green + checkmark",
          duration: "0.4s",
          color: THEME.colors.correct,
        },
        {
          name: "wrong_answer",
          type: "shake_horizontal + red_flash",
          duration: "0.3s",
          color: THEME.colors.error,
          intensity: 4, // px 震动幅度
        },
        {
          name: "heart_favorite",
          type: "scale_burst + particles",
          duration: "0.4s",
          particle_count: 8,
          particle_color: THEME.colors.accent,
        },
        {
          name: "card_flip",
          type: "3d_rotate_y",
          duration: "0.35s",
          perspective: 800,
        },
        {
          name: "modal_enter",
          type: "slide_up + fade",
          duration: "0.3s",
          origin: "bottom",
        },
        {
          name: "list_item_enter",
          type: "slide_left + fade",
          duration: "0.25s",
          stagger: "0.03s",
        },
      ],
      glass_effect: {
        background: THEME.colors.glass,
        backdrop_filter: THEME.blur,
        border: "1px solid rgba(255,255,255,0.2)",
        shadow: THEME.shadow,
      },
    };
  }

  /** 学习进度页 UI */
  getProgressScreen(data) {
    return {
      ui: "progress",
      style: "harmony_os_7",
      components: [
        {
          id: "streak_card",
          type: "hero_card",
          data: {
            current_streak: data?.streak || 0,
            longest_streak: data?.longestStreak || 0,
            icon: "🔥",
          },
        },
        {
          id: "weekly_chart",
          type: "bar_chart",
          data: data?.weeklyProgress || [],
          color: THEME.colors.primary,
        },
        {
          id: "level_breakdown",
          type: "ring_charts",
          data: {
            N5: data?.n5Progress || 0,
            N4: data?.n4Progress || 0,
            N3: data?.n3Progress || 0,
          },
        },
        {
          id: "accuracy_trend",
          type: "line_chart",
          data: data?.accuracyTrend || [],
          color: THEME.colors.secondary,
        },
      ],
    };
  }
}

module.exports = new UIEngine();
