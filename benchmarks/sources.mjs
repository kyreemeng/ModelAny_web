export const SNAPSHOT_SCHEMA_VERSION = 1;

export const SCENES = {
  research: {
    en: 'Research',
    zh: '研究',
    disclaimer: {
      en: 'Research is represented by deep research, reasoning, data analysis, and search preference proxies. It is not a measure of factual accuracy for every topic.',
      zh: '研究场景使用深度研究、推理、数据分析与搜索偏好作为代理指标，不能代表所有主题的事实准确性。',
    },
  },
  writing: {
    en: 'Writing',
    zh: '写作',
    disclaimer: {
      en: 'General chat preference and research synthesis are proxies for writing quality, not a universal style ranking.',
      zh: '通用对话偏好与研究表达结果仅是写作质量的代理指标，不构成通用文风排名。',
    },
  },
  coding: {
    en: 'Coding',
    zh: '编程',
    disclaimer: {
      en: 'SWE-bench evaluates agent systems on repository issues; LiveBench and Arena measure coding tasks and preferences separately.',
      zh: 'SWE-bench 评测的是代码代理系统解决仓库问题的能力，LiveBench 与 Arena 分别测量客观编程任务与偏好，不能直接相加。',
    },
  },
  learning: {
    en: 'Learning',
    zh: '学习',
    disclaimer: {
      en: 'Reasoning, data analysis, and research scores are learning-support proxies, not a pedagogical-quality certification.',
      zh: '推理、数据分析与研究成绩仅是学习辅助能力的代理指标，不是教学质量认证。',
    },
  },
  creative: {
    en: 'Creative',
    zh: '创意',
    disclaimer: {
      en: 'Design, vision, and chat preference results reflect the benchmark voters and prompts, not universal creative quality.',
      zh: '界面设计、视觉与对话偏好反映的是该基准的投票者和题目，并不代表普遍的创意质量。',
    },
  },
  everyday: {
    en: 'Everyday life',
    zh: '生活',
    disclaimer: {
      en: 'No general authoritative benchmark covers everyday assistance. General chat, search, and browser-use results are displayed only as proxies.',
      zh: '目前没有覆盖日常生活助手的通用权威基准。通用对话、搜索与浏览器任务仅作为代理指标展示。',
    },
  },
};

export const SOURCES = {
  arena: {
    id: 'arena',
    name: 'Arena',
    authority: 'Official leaderboard dataset (LMArena / HuggingFace)',
    sourceUrl: 'https://arena.ai/leaderboard',
    machineUrl: 'https://datasets-server.huggingface.co/rows',
    datasetId: 'lmarena-ai/leaderboard-dataset',
    metric: 'Elo',
    unit: 'Elo',
    disclaimer: {
      en: 'Arena asks humans to vote on blind side-by-side answers. Data is fetched directly from the official lmarena-ai/leaderboard-dataset on HuggingFace with Elo ratings, confidence intervals, and vote counts.',
      zh: 'Arena 通过盲测双盲投票衡量人类偏好。数据直接来自 HuggingFace 上的官方 lmarena-ai/leaderboard-dataset，保留 Elo 分数、置信区间与投票数。',
    },
  },
  livebench: {
    id: 'livebench',
    name: 'LiveBench 2.0',
    authority: 'Official benchmark',
    sourceUrl: 'https://livebench.ai/',
    machineUrl: 'https://livebench.ai/',
    metric: 'Score',
    unit: 'points',
    disclaimer: {
      en: 'LiveBench 2.0 publishes contamination-free, objective long-horizon tasks across coding, reasoning, research, browser use, data analysis, and design. Each category is scored independently on a 0–100 scale.',
      zh: 'LiveBench 2.0 发布防污染的客观长程任务评测，覆盖编程、推理、深度研究、浏览器操作、数据分析与设计，各项按 0–100 分独立计分。',
    },
  },
  swebench: {
    id: 'swebench',
    name: 'SWE-bench Verified',
    authority: 'Official benchmark',
    sourceUrl: 'https://www.swebench.com/verified',
    machineUrl: 'https://www.swebench.com/',
    metric: 'Resolved',
    unit: '%',
    disclaimer: {
      en: 'This result concerns an agent configuration and real GitHub repository issue resolution, not generic chat coding.',
      zh: '该结果针对特定代理配置和真实 GitHub 仓库问题解决率，不代表通用聊天式编程能力。',
    },
  },
};

export const SOURCE_SCENE_MAP = {
  arena: {
    research: ['search', 'text'],
    writing: ['text'],
    coding: ['code', 'webdev'],
    learning: ['text', 'vision'],
    creative: ['text', 'vision', 'webdev'],
    everyday: ['text'],
  },
  livebench: {
    research: ['Research', 'Reasoning', 'Data Analysis'],
    writing: ['Research', 'Design'],
    coding: ['Coding', 'Long Agentic'],
    learning: ['Reasoning', 'Data Analysis', 'Research'],
    creative: ['Design'],
    everyday: ['Browser', 'Research'],
  },
  swebench: { coding: ['Verified'] },
};

/**
 * The 11 official AI web apps supported in the ModelAny launcher, in display order.
 */
export const LAUNCHER_PRODUCTS = [
  'ChatGPT',
  'Claude',
  'Gemini',
  'DeepSeek',
  'Grok',
  'Kimi',
  'Qwen',
  'Doubao',
  'GLM',
  'Yuanbao',
  'Wenxin',
];

export const MODEL_ALIASES = [
  { product: 'ChatGPT', match: /(?:^|[^a-z])(gpt[\d.-]*|chatgpt|o[134](?:[\s-]|$))/i },
  { product: 'Claude', match: /(?:^|[^a-z])claude/i },
  { product: 'Gemini', match: /(?:^|[^a-z])gemini/i },
  { product: 'DeepSeek', match: /(?:^|[^a-z])deepseek/i },
  { product: 'Grok', match: /(?:^|[^a-z])grok/i },
  { product: 'Kimi', match: /(?:^|[^a-z])(kimi|moonshot)/i },
  { product: 'Qwen', match: /(?:^|[^a-z])(qwen[\d.]*|qwq|alibaba)/i },
  { product: 'Doubao', match: /(?:^|[^a-z])(doubao|dola|seed[\s-])/i },
  { product: 'GLM', match: /(?:^|[^a-z])(glm[\d.-]*|chatglm|zhipu)/i },
  { product: 'Yuanbao', match: /(?:^|[^a-z])(hunyuan|yuanbao|hy\d+)/i },
  { product: 'Wenxin', match: /(?:^|[^a-z])(wenxin|ernie)/i },
];

const ORG_ALIASES = {
  openai: 'ChatGPT',
  anthropic: 'Claude',
  deepseek: 'DeepSeek',
  xai: 'Grok',
  moonshot: 'Kimi',
  'moonshot ai': 'Kimi',
  alibaba: 'Qwen',
  qwen: 'Qwen',
  bytedance: 'Doubao',
  zai: 'GLM',
  'z.ai': 'GLM',
  zhipu: 'GLM',
  tencent: 'Yuanbao',
  baidu: 'Wenxin',
};

export function resolveProduct(modelExactName, organization = null) {
  const name = String(modelExactName || '');
  const org = String(organization || '').trim().toLowerCase();

  // For Google, only map Gemini models to Gemini (exclude Gemma open weights)
  if (org === 'google') {
    return /gemini/i.test(name) ? 'Gemini' : null;
  }
  if (org && ORG_ALIASES[org]) {
    return ORG_ALIASES[org];
  }

  const hit = MODEL_ALIASES.find((alias) => alias.match.test(name));
  return hit ? hit.product : null;
}

export function isValidSnapshot(snapshot) {
  if (!snapshot || snapshot.schemaVersion !== SNAPSHOT_SCHEMA_VERSION) return false;
  if (!/^\d{4}-\d{2}-\d{2}T/.test(snapshot.retrievedAt || '')) return false;
  if (!Array.isArray(snapshot.records) || !Array.isArray(snapshot.sources)) return false;
  return snapshot.records.every((record) =>
    typeof record.source === 'string' &&
    typeof record.sourceUrl === 'string' &&
    typeof record.modelExactName === 'string' &&
    typeof record.metric === 'string' &&
    typeof record.unit === 'string' &&
    typeof record.score === 'number' &&
    typeof record.rank === 'number'
  );
}
