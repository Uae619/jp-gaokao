# 高考日语学习引擎

React Native + Expo 构建的日语学习 Android 应用，面向中国高考日语备考。纯离线优先，所有学习数据内嵌。

## 功能

| 模块 | 说明 |
|------|------|
| 单词学习 | 卡片翻转、搜索、列表三模式，N5-N1 + 初中/高中 ~5500 词 |
| 单词拼写 | 看中文写日语，自动错题本 |
| 语法讲解 | N5-N1 语法点 + 220句型，接续方式、例句、易错点 |
| 题库系统 | 高考真题 + 模拟卷 + 日常训练 |
| 阅读理解 | 12 篇文章 + 题目 |
| 作文训练 | 18 题，范文 + 评分标准 |
| AI 助手 | DeepSeek/通义千问/智谱/OpenAI，单词详解、语法问答、作文批改 |
| 学习计划 | 艾宾浩斯遗忘曲线，7/30/90 天计划 |

## 技术栈

- React Native 0.85.3 + Expo SDK 56
- React 19.2.3 + React Navigation 7
- Hermes JS 引擎
- AsyncStorage 数据持久化
- Android 原生构建 (JDK 17)

## 构建

```bash
# JDK 17 必须
export JAVA_HOME="C:/Program Files/Eclipse Adoptium/jdk-17.0.19.10-hotspot"
export ANDROID_HOME="C:/Users/Administrator/AppData/Local/Android/Sdk"

cd android
./gradlew assembleRelease
# APK → android/app/build/outputs/apk/release/app-release.apk
```

## 数据结构

所有数据存于 `data/` 目录 JSON 文件：

| 文件 | 内容 | 数量 |
|------|------|------|
| `words_n5.json` | N5 词汇 | 545 |
| `words_n4.json` | N4 词汇 | 699 |
| `words_n3.json` | N3 词汇 | 956 |
| `words_n2.json` | N2 词汇 | 1191 |
| `words_n1.json` | N1 词汇 | 1653 |
| `words_junior.json` | 初中日语 | 60 |
| `words_senior.json` | 高中日语 | 50 |
| `words_senior_book1.json` | 人教版第一册 | 315 |
| `grammar.json` | N5-N3 语法 | 707 |
| `grammar_n2.json` | N2 语法 | 180 |
| `grammar_n1.json` | N1 语法 | 135 |
| `sentences_n5n3.json` | 句型 | 217 |
| `exams_gaokao.json` | 高考真题 | 5 套 |
| `exams_mock.json` | 模拟卷 | 4 套 |
| `exams_practice.json` | 日常训练 | 60 题 |
| `readings.json` | 阅读理解 | 12 篇 |
| `writing_topics.json` | 作文题目 | 18 题 |

## 开源协议

MIT License
