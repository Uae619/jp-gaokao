// AI 服务 — 支持 DeepSeek / 通义千问 / 智谱 / OpenAI 兼容
import AsyncStorage from '@react-native-async-storage/async-storage';

const AI_CONFIG_KEY = '@jp_gaokao/ai_config';

const PROVIDERS = {
  deepseek: { name: 'DeepSeek', baseURL: 'https://api.deepseek.com/v1', models: ['deepseek-chat', 'deepseek-v4-flash', 'deepseek-v4-pro'] },
  qwen: { name: '通义千问', baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen-turbo', 'qwen-plus', 'qwen-max'] },
  zhipu: { name: '智谱 GLM', baseURL: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-4-flash', 'glm-4'] },
  openai: { name: 'OpenAI 兼容', baseURL: 'https://api.openai.com/v1', models: ['gpt-4o-mini', 'gpt-4o'] },
};

// 获取 AI 配置
export async function getAIConfig() {
  try {
    const raw = await AsyncStorage.getItem(AI_CONFIG_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

// 保存 AI 配置
export async function saveAIConfig(config) {
  await AsyncStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
}

// 检查是否已配置
export async function isAIConfigured() {
  const config = await getAIConfig();
  return !!(config && config.apiKey);
}

// 获取提供商列表
export function getProviders() {
  return PROVIDERS;
}

// 调用 AI
export async function chatWithAI(messages, options = {}) {
  const config = await getAIConfig();
  if (!config || !config.apiKey) {
    throw new Error('请先在设置中配置 AI API Key');
  }

  const provider = PROVIDERS[config.provider] || PROVIDERS.deepseek;
  const model = config.model || provider.models[0];
  const baseURL = config.baseURL || provider.baseURL;

  const systemPrompt = options.systemPrompt || `你是高考日语学习助手。请用中文回答，日语例句要标注读音和翻译。
回答格式要求：
- 简洁清晰
- 日语例句格式：日本語（读音）→ 中文翻译
- 语法解释要易懂
- 适合 N5-N3 水平`;

  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    temperature: options.temperature || 0.7,
    max_tokens: options.maxTokens || 2000,
  };

  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`AI 请求失败: ${response.status} ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// 预定义的 AI 辅助功能
export const AI_FUNCTIONS = {
  wordExplain: {
    title: '单词详解',
    prompt: (word) => `请详细讲解日语单词「${word}」：
1. 读音（假名）
2. 中文意思
3. 词性
4. 3个例句（带中文翻译）
5. 记忆技巧
6. 易混淆词语辨析`,
  },
  grammarExplain: {
    title: '语法解析',
    prompt: (grammar) => `请详细讲解日语语法「${grammar}」：
1. 含义和用法
2. 接续方式
3. 3个例句（带中文翻译）
4. 中国学生常见错误`,
  },
  writingReview: {
    title: '作文批改',
    prompt: (essay, topic) => `请批改这篇日语作文，主题是「${topic}」：

作文内容：
${essay}

请从以下方面评价：
1. 语法准确性
2. 词汇使用
3. 文章结构
4. 改进建议
5. 评分（满分30分）`,
  },
  generateSentence: {
    title: '生成例句',
    prompt: (word) => `请为日语单词「${word}」生成3个自然的例句，每个例句带中文翻译。例句要贴近日常生活，适合高考日语水平。`,
  },
  answerQuestion: {
    title: '自由提问',
    prompt: (question) => `请回答以下日语学习问题：${question}`,
  },
};
