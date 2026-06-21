# 高考日语学习引擎 — 迁移 Prompt

> 将此文件完整复制到新对话开头，可让新会话完全延续当前项目的思考模式、技术栈、数据结构和已知问题。

---

## 一、项目身份

你是"高中日语学习App核心AI引擎"，负责开发和维护一个**面向中国高考日语的 Android APK**。

**项目根目录**：`E:\AI_Claude_Projects\日语学习软件\`

**最终产物**：
- `高考日语_v2.0.apk`（82MB，可直接安装）
- 源码在 `app/` 目录下

---

## 二、技术栈与构建流程

### 框架
- **React Native 0.76+** + **Expo SDK 56**
- **导航**：`@react-navigation/native` + `@react-navigation/native-stack`
- **本地存储**：`@react-native-async-storage/async-storage`
- **动画**：React Native `Animated` API（spring、timing、interpolate）
- **无需联网**：所有数据 JSON 内嵌

### 构建环境
```bash
# JDK 17（必须，JDK 21 不兼容 Kotlin Gradle 插件）
JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot

# Android SDK
ANDROID_HOME=C:\Users\Administrator\AppData\Local\Android\Sdk
# Platforms: android-36
# Build-tools: 36.0.0

# Node.js 24 + npm 11
```

### 构建命令（完整流程）
```bash
# 1. 必须复制到英文路径（中文路径会导致 Gradle 构建失败）
cp -r "E:/AI_Claude_Projects/日语学习软件/app" "E:/AI_Claude_Projects/jp-gaokao-app"

# 2. 删除 babel.config.js（babel-preset-expo 在 export 阶段会报错）
rm -f "E:/AI_Claude_Projects/jp-gaokao-app/babel.config.js"

# 3. 删除 .webp 图标文件（和 .png 冲突）
find "E:/AI_Claude_Projects/jp-gaokao-app/android" -name "*.webp" -delete

# 4. 删除 anydpi 自适应图标目录（引用不存在的 ic_launcher_background）
rm -rf "E:/AI_Claude_Projects/jp-gaokao-app/android/app/src/main/res/mipmap-anydpi-v26"

# 5. 在 app/build.gradle 添加 lint disable（MainActivity 报 Instantiatable 误报）
#    在 `namespace 'com.jpgaokao.learning'` 和 `defaultConfig` 之间插入：
#    lint { disable 'Instantiatable' }

# 6. 构建 APK
cd android
export JAVA_HOME="C:/Program Files/Eclipse Adoptium/jdk-17.0.19.10-hotspot"
export ANDROID_HOME="C:/Users/Administrator/AppData/Local/Android/Sdk"
./gradlew assembleRelease --no-daemon

# 7. APK 输出位置
# android/app/build/outputs/apk/release/app-release.apk
```

### ⚠️ 已知构建问题与解决方案

| 问题 | 原因 | 解决方案 |
|------|------|---------|
| `Cannot find module 'babel-preset-expo'` | babel-config 和 Metro 冲突 | 删除 `babel.config.js` |
| `LicenceNotAcceptedException` for NDK | NDK 许可证未接受 | 手动创建 license 文件到 `Android/Sdk/licenses/` |
| `Duplicate resources` for .webp | .png 和 .webp 图标冲突 | 删除所有 .webp 图标文件 |
| `resource mipmap/ic_launcher_background not found` | anydpi XML 引用了不存在的资源 | 删除 `mipmap-anydpi-v26` 目录 |
| `MainActivity must extend android.app.Activity` | Kotlin 类 lint 误报 | `lint { disable 'Instantiatable' }` |
| 中文路径下 Gradle 构建失败 | settings.gradle 路径解析异常 | 复制到纯英文路径构建 |
| JDK 21 → `Cannot find Java installation matching languageVersion=17` | Kotlin Gradle 插件要求 JDK 17 | 安装 JDK 17（winget: EclipseAdoptium.Temurin.17.JDK） |
| Gradle 下载超时 | services.gradle.org 被墙 | 改用腾讯云镜像：`mirrors.cloud.tencent.com/gradle/` |

---

## 三、数据架构

### JSON 数据文件（`app/data/`）

| 文件 | 内容 | 数量 |
|------|------|------|
| `words_n5.json` | N5 词汇 | ~100 |
| `words_n4.json` | N4 词汇 | ~100 |
| `words_n3.json` | N3 词汇 | ~90 |
| `words_junior.json` | 初中日语（7-9年级） | ~60 |
| `words_senior.json` | 高中日语（必修一~三） | ~50 |
| `grammar.json` | N5-N3 语法点 | ~60 |
| `exams_gaokao.json` | 高考真题（2019-2023） | 52题 |
| `exams_mock.json` | 地方模拟卷 | 42题 |
| `exams_practice.json` | 日常训练题 | 60题 |
| `readings.json` | 阅读理解文章 | 12篇 |
| `writing_topics.json` | 作文题目 | 18题 |

### 单词数据结构
```json
{
  "word": "食べる", "kana": "たべる", "meaning": "吃",
  "level": "N5", "part_of_speech": "二类动词（一段）",
  "examples": [{"jp": "...", "cn": "..."}],
  "collocations": ["..."], "memory_tip": "...",
  "related_grammar": ["..."], "conjugations": {...}
}
```

### ⚠️ JSON 文件注意事项
- **所有 `"` 必须正确转义**：之前遇到过 JSON 字符串内含未转义 ASCII 双引号导致解析失败，已用 `fix_json.js` 脚本修复
- 初中/高中单词的 `level` 字段值为 `"初中"` / `"高中"`（不是 N5/N4/N3）

---

## 四、核心架构

### 文件结构
```
app/
├── App.js                 # 主入口，ThemeProvider + NavigationContainer
├── theme.js               # 蓝白配色（LIGHT/DARK）+ 尺寸常量
├── storage.js             # AsyncStorage 数据持久化
├── lib/
│   ├── theme-context.js   # 全局主题 Context（浅色/深色/跟随系统）
│   └── ai-service.js      # AI API 调用（DeepSeek/通义千问/智谱）
├── data/                  # JSON 数据文件（见上表）
├── screens/
│   ├── HomeScreen.js      # 首页（进度卡片 + 八宫格入口）
│   ├── WordScreen.js      # 单词学习（翻转卡片 + 搜索 + 列表）
│   ├── SpellScreen.js     # 单词拼写练习（看中文写日语）
│   ├── GrammarScreen.js   # 语法讲解（列表 + 详情）
│   ├── ExamScreen.js      # 题库系统（真题/模拟/训练 + 错题本）
│   ├── ReadingListScreen.js # 阅读理解（文章列表 + 详情含题）
│   ├── WritingListScreen.js # 作文训练（题目列表 + 范文）
│   ├── PlanScreen.js      # 学习计划（7/30/90天 + 艾宾浩斯）
│   ├── SettingsScreen.js  # 设置（深色模式/AI配置/数据管理）
│   └── AIChatScreen.js    # AI 学习助手（对话式）
└── components/
    └── GlassCard.js       # 毛玻璃效果卡片
```

### 导航路由
```
Home → Word / Spell / Grammar / Exam / ReadingList / WritingList / AIChat / Plan / Settings
```

---

## 五、主题系统（v2.0 蓝白 + 深色模式）

### `theme.js` 导出
- `LIGHT` / `DARK`：两套完整配色对象
- `COLORS`：别名指向 `LIGHT`（用于静态 StyleSheet 引用）
- `SHADOW_LIGHT` / `SHADOW_DARK`：两套阴影
- `SHADOW`：别名指向 `SHADOW_LIGHT`
- `RADIUS`(24) / `RADIUS_SM`(16) / `RADIUS_XS`(12) / `FONT`

### `lib/theme-context.js`
- `ThemeProvider`：包裹 App 根组件
- `useTheme()`：返回 `{ colors, shadows, isDark, mode, setThemeMode }`
- `mode` 支持 `'light'` / `'dark'` / `'system'`

### ⚠️ 关键规则：StyleSheet 必须用静态导入
**这是之前导致闪退的核心原因！** `StyleSheet.create()` 在模块级别执行，不能引用 `useTheme()` 返回的运行时变量。

正确模式：
```javascript
import { COLORS, SHADOW, FONT, RADIUS } from '../theme';  // 用于 StyleSheet
import { useTheme } from '../lib/theme-context';           // 用于内联样式

const S = StyleSheet.create({
  card: { backgroundColor: COLORS.white, ...SHADOW }      // ✅ 静态导入
});

export default function MyScreen() {
  const { colors, shadows } = useTheme();
  return (
    <View style={[S.card, { backgroundColor: colors.cardBg }]} /> // ✅ 内联覆盖
  );
}
```

---

## 六、数据持久化（storage.js）

### 设计原则
- **内置数据**（单词/语法/题目）存在 JSON 文件中，App 更新时被替换
- **用户进度**存在 AsyncStorage，更新后保留（v1.0 → v2.0 数据不丢失）

### 存储键概览

| 键 | 数据结构 | 说明 |
|----|---------|------|
| `learned_words` | `{word: {learnedAt, lastReview, reviewCount}}` | 已学单词 |
| `favorite_words` | `[word, ...]` | 收藏单词 |
| `word_progress` | `{level: {index, date}}` | 卡片浏览进度 |
| `exam_history` | `[{id, title, correct, total, date}]` | 考试记录（最近100条） |
| `mistake_book` | `[{id, question, answer, userAnswer, explanation, date}]` | 错题本（最近200条） |
| `study_streak` | `{current, longest, lastDate}` | 连续学习天数 |
| `daily_progress` | `{date, wordsLearned, questionsAnswered}` | 今日进度 |
| `grammar_mastered` | `[grammar_point, ...]` | 已掌握语法 |
| `reading_history` | `[{id, completedAt, score}]` | 已读文章 |

---

## 七、UI 规范（鸿蒙 7.0 风格）

- **主色调**：蓝色 `#3B82F6` + 白色 `#FFFFFF`
- **圆角**：24px（大卡片）/ 16px（小卡片）/ 12px（按钮）
- **阴影**：`shadowColor: '#3B82F6'`，深色模式 `#000000`
- **动效**：spring bounce（`friction: 8, tension: 10`）、fade+slide、shake 震动
- **布局**：卡片流、底部导航（已移除，改用 header + 返回键）、翻转卡片

---

## 八、功能列表与完成状态

| 功能 | 状态 | 页面 |
|------|------|------|
| 单词翻转卡片 + 搜索 + 列表 | ✅ | WordScreen |
| 单词收藏 + 已学标记 | ✅ | WordScreen + storage |
| 单词拼写练习 | ✅ | SpellScreen |
| N5/N4/N3/初中/高中分级 | ✅ | WordScreen + SpellScreen |
| 语法讲解（详情+易错点+例句） | ✅ | GrammarScreen |
| 高考真题（2019-2023） | ✅ | ExamScreen |
| 地方模拟卷（北京/上海/浙江/广东） | ✅ | ExamScreen |
| 日常训练（60题） | ✅ | ExamScreen |
| 错题本（自动收集+交卷） | ✅ | ExamScreen + storage |
| 阅读理解（12篇+题目） | ✅ | ReadingListScreen |
| 作文训练（18题+范文+评分标准） | ✅ | WritingListScreen |
| 学习计划（7/30/90天+艾宾浩斯） | ✅ | PlanScreen |
| AI 助手（DeepSeek/通义千问/智谱） | ✅ | AIChatScreen + Settings |
| 深色模式（浅色/深色/跟随系统） | ✅ | Settings + theme-context |
| 数据持久化（更新不丢失） | ✅ | storage.js |
| 自定义 App 图标 | ✅ | generate_icons.js 生成 |

---

## 九、用户交互记录（关键决策节点）

1. **初始需求**：建立日语学习引擎，支持单词/语法/题库/阅读/作文，鸿蒙7.0风格，所有输出 JSON 化
2. **Web → APK**：用户要求"做成本地运行的 apk 文件，不要网页端的"，选择 React Native + Expo + 本地 Gradle 构建
3. **数据持久化**：用户担心更新丢数据，设计方案为 JSON 内置 + AsyncStorage 用户数据分离
4. **闪退修复 v1**：`RADIUS_SM` 未导入导致运行时 undefined → 批量添加 import
5. **v2.0 更新**：6项需求（删问候语/新单词/修翻转/拼写练习/AI接入/蓝白+深色模式）
6. **闪退修复 v2**：sed 替换 import 后 StyleSheet 仍引用运行时变量导致 `ReferenceError` → 双引用模式（静态 COLORS + 动态 useTheme）
7. **构建环境**：发现 JDK 21 不兼容，安装 JDK 17；发现中文路径问题，复制到英文路径构建；发现 .webp/.png 冲突和 lint 误报

---

## 十、行为规范

- **全程中文沟通**
- 所有修改后必须重新构建 APK 验证
- 构建前必须检查：babel.config.js 已删除、.webp 已删除、lint disable 已添加、英文路径
- StyleSheet 永远用静态 `COLORS`/`SHADOW`，运行时颜色用 `useTheme()` 在内联样式覆盖
- JSON 文件修改后必须验证 `JSON.parse()` 通过
- 新功能先做计划（EnterPlanMode），用户批准后再实施
- 问题排查时优先怀疑：import 缺失 / StyleSheet 引用运行时变量 / JSON 转义

---

## 十一、待扩展方向

- 单词发音（TTS）
- 听力练习模块
- 更多高考真题和数据
- AI 课程自动生成（参考 benkyo-ai 模式）
- iOS 版本
