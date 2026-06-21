// 高考日语学习引擎 — API Server
const http = require("http");
const fs = require("fs");
const path = require("path");

const wordEngine = require("./engine/word_engine");
const grammarEngine = require("./engine/grammar_engine");
const examEngine = require("./engine/exam_engine");
const readingEngine = require("./engine/reading_engine");
const writingEngine = require("./engine/writing_engine");
const studyPlanEngine = require("./engine/study_plan_engine");
const uiEngine = require("./engine/ui_engine");

const PORT = process.env.PORT || 3456;

// ========== Router ==========
const routes = {
  // ── 单词模块 ──
  "GET /api/word/lookup": (params) => wordEngine.lookup(params.q || ""),
  "GET /api/word/card": (params) => wordEngine.getWordCard(params.q || ""),
  "GET /api/word/list": (params) =>
    wordEngine.getWordsByLevel(
      params.level || "N5",
      parseInt(params.offset) || 0,
      parseInt(params.limit) || 20
    ),
  "GET /api/word/daily": (params) =>
    wordEngine.getDailyWords(
      parseInt(params.count) || 10,
      params.level || null
    ),
  "GET /api/word/search": (params) =>
    wordEngine.search(params.q || "", params.level || null),

  // ── 语法模块 ──
  "GET /api/grammar/lookup": (params) =>
    grammarEngine.lookup(params.q || ""),
  "GET /api/grammar/list": (params) =>
    grammarEngine.getByLevel(params.level || "N5"),
  "GET /api/grammar/overview": () => grammarEngine.getAllOverview(),
  "GET /api/grammar/search": (params) =>
    grammarEngine.searchByKeyword(params.q || ""),

  // ── 题库模块 ──
  "GET /api/exam/gaokao": (params) =>
    examEngine.getGaokaoReal(
      params.year ? parseInt(params.year) : null,
      params.section || null
    ),
  "GET /api/exam/mock": (params) =>
    examEngine.getMockExams(params.region || null),
  "GET /api/exam/practice": (params) =>
    examEngine.getPractice(
      params.grammar || null,
      params.level || null,
      parseInt(params.count) || 10
    ),
  "GET /api/exam/generate": (params) =>
    examEngine.generateMockTest(params.section || "日语知识运用"),
  "POST /api/exam/mistake-review": (body) =>
    examEngine.getMistakeReview(body.mistake_points || []),

  // ── 阅读模块 ──
  "GET /api/reading/list": (params) =>
    readingEngine.getList(
      params.level || null,
      params.source || null,
      parseInt(params.offset) || 0,
      parseInt(params.limit) || 10
    ),
  "GET /api/reading/article": (params) =>
    readingEngine.getArticle(params.id || ""),
  "GET /api/reading/training": (params) =>
    readingEngine.generateTraining(
      params.level || "N4",
      parseInt(params.count) || 3
    ),
  "GET /api/reading/tag": (params) =>
    readingEngine.getByTag(params.tag || ""),

  // ── 作文模块 ──
  "GET /api/writing/topics": (params) =>
    writingEngine.getTopics(params.category || null),
  "GET /api/writing/topic": (params) =>
    writingEngine.getTopic(params.id || ""),
  "GET /api/writing/generate": (params) =>
    writingEngine.generatePrompt(params.difficulty || null),
  "GET /api/writing/categories": () => writingEngine.getCategories(),

  // ── 学习计划 ──
  "GET /api/plan/generate": (params) =>
    studyPlanEngine.generate(
      parseInt(params.days) || 30,
      params.target || "N3",
      parseInt(params.minutes) || 60
    ),
  "POST /api/plan/review": (body) =>
    studyPlanEngine.getReviewSchedule(
      new Date(body.start_date || Date.now()),
      body.items || []
    ),

  // ── UI 模块 ──
  "GET /api/ui/home": (params) =>
    uiEngine.getHomeScreen(params.name || "同学", {
      streak: parseInt(params.streak) || 0,
      todayWords: parseInt(params.today_words) || 0,
      todayGoal: parseInt(params.today_goal) || 10,
      totalWords: parseInt(params.total_words) || 0,
      accuracy: parseInt(params.accuracy) || 0,
    }),
  "GET /api/ui/animation-rules": () => uiEngine.getAnimationRules(),
  "GET /api/ui/exam-screen": () => uiEngine.getExamScreen(),
  "GET /api/ui/reading-screen": () => uiEngine.getReadingScreen(),
  "GET /api/ui/grammar-screen": () => uiEngine.getGrammarScreen(),
  "GET /api/ui/progress": (params) =>
    uiEngine.getProgressScreen({
      streak: parseInt(params.streak) || 0,
      longestStreak: parseInt(params.longest) || 0,
    }),

  // ── 健康检查 ──
  "GET /api/health": () => ({
    status: "ok",
    name: "高考日语学习引擎",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  }),
};

// ========== HTTP Server ==========
const server = http.createServer((req, res) => {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  const method = req.method;

  // Static files
  if (pathname === "/" || pathname === "/index.html") {
    serveStatic(res, "public/index.html", "text/html; charset=utf-8");
    return;
  }
  if (pathname.startsWith("/public/")) {
    const filePath = pathname.replace("/public/", "public/");
    const ext = path.extname(filePath);
    const mime = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "application/javascript",
      ".json": "application/json",
      ".svg": "image/svg+xml",
    }[ext] || "text/plain";
    serveStatic(res, filePath, mime + "; charset=utf-8");
    return;
  }

  // API routing
  const routeKey = `${method} ${pathname}`;
  const handler = routes[routeKey];

  if (!handler) {
    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Not Found", path: pathname }));
    return;
  }

  // Parse query params
  const params = {};
  for (const [k, v] of url.searchParams) {
    params[k] = v;
  }

  // Handle GET
  if (method === "GET") {
    try {
      const result = handler(params);
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
      });
      res.end(JSON.stringify(result, null, 2));
    } catch (err) {
      res.writeHead(500, {
        "Content-Type": "application/json; charset=utf-8",
      });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // Handle POST
  if (method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const json = body ? JSON.parse(body) : {};
        const result = handler(json);
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
        });
        res.end(JSON.stringify(result, null, 2));
      } catch (err) {
        res.writeHead(400, {
          "Content-Type": "application/json; charset=utf-8",
        });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }
});

function serveStatic(res, filePath, mime) {
  const fullPath = path.join(__dirname, filePath);
  if (!fs.existsSync(fullPath)) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }
  const content = fs.readFileSync(fullPath, "utf-8");
  res.writeHead(200, { "Content-Type": mime });
  res.end(content);
}

server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║    🦊 高考日语学习引擎 v1.0                   ║
║    Japanese Gaokao Learning Engine           ║
║                                              ║
║    Server:  http://localhost:${PORT}             ║
║    API:     http://localhost:${PORT}/api/         ║
║    Health:  http://localhost:${PORT}/api/health   ║
╚══════════════════════════════════════════════╝
  `);
});
