/**
 * Plain-language helpers that load the latest public benchmark snapshot
 * and only return records where every compared product shares the same source category.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveProduct } from '../../benchmarks/sources.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const LATEST = join(ROOT, 'benchmarks', 'data', 'latest.json');

export const PRODUCT_BY_MODEL_ID = {
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  gemini: 'Gemini',
  deepseek: 'DeepSeek',
  grok: 'Grok',
  kimi: 'Kimi',
  qwen: 'Qwen',
  doubao: 'Doubao',
  glm: 'GLM',
  yuanbao: 'Yuanbao',
  wenxin: 'Wenxin',
};

const FALLBACK_PRODUCT_NAME = {
  grok: 'Grok',
  yuanbao: 'Tencent Yuanbao',
};

export const CATEGORY_LABEL = {
  text: { en: 'General chat preference', zh: '通用对话偏好' },
  code: { en: 'Coding preference', zh: '编程偏好' },
  webdev: { en: 'WebDev coding', zh: 'Web 开发偏好' },
  search: { en: 'Search-style preference', zh: '搜索问答偏好' },
  vision: { en: 'Vision & multimodal', zh: '视觉多模态偏好' },
  Verified: { en: 'Real software-issue fixing', zh: '真实软件问题修复' },
  'Long Agentic': { en: 'Long-horizon agentic', zh: '长程智能体' },
  'Agentic Coding': { en: 'Agentic coding', zh: '智能体编程' },
  Coding: { en: 'Coding tasks', zh: '编程任务' },
  Reasoning: { en: 'Reasoning', zh: '逻辑推理' },
  Research: { en: 'Deep research', zh: '深度研究' },
  'Data Analysis': { en: 'Data analysis', zh: '数据分析' },
  Browser: { en: 'Browser use', zh: '浏览器操作' },
  Design: { en: 'Design & UI', zh: '界面设计' },
  Mathematics: { en: 'Mathematics', zh: '数学' },
  'Instruction Following': { en: 'Instruction following', zh: '指令遵循' },
  Language: { en: 'Language tasks', zh: '语言任务' },
};

export const CATEGORY_ORDER_LIST = [
  'arena::text',
  'arena::code',
  'arena::webdev',
  'arena::search',
  'arena::vision',
  'livebench::Coding',
  'livebench::Reasoning',
  'livebench::Long Agentic',
  'livebench::Research',
  'livebench::Data Analysis',
  'livebench::Browser',
  'livebench::Design',
  'swebench::Verified',
];

const SOURCE_PLAIN = {
  arena: {
    en: 'Arena asks people to pick the better answer without knowing which model wrote it. A higher Elo means more human preference votes in that category—not an overall product ranking.',
    zh: 'Arena 让用户在不知道模型身份的情况下盲选更好的回答。Elo 越高，说明该类别里人工偏好票越多——并不等于产品的全面最优。',
  },
  swebench: {
    en: 'SWE-bench Verified measures how often an AI coding setup can fix real GitHub issues. A higher resolved percentage means more issues were fixed in that specific test setup.',
    zh: 'SWE-bench Verified 衡量 AI 编程系统修好真实 GitHub 问题的比例。解决率越高，说明在该次测试设置中修好的问题越多。',
  },
  livebench: {
    en: 'LiveBench 2.0 scores models on regularly refreshed, contamination-free objective tasks (0–100 scale). Higher category scores mean better measured performance on that task type—not a universal ranking.',
    zh: 'LiveBench 2.0 用定期更新、防污染的客观题目按 0–100 分给模型打分。类别分数越高，说明该类任务上的测量表现更好——并不构成通用总排名。',
  },
};

let cachedSnapshot = null;

export function loadBenchmarkSnapshot(forceReload = false) {
  if (cachedSnapshot && !forceReload) return cachedSnapshot;
  if (!existsSync(LATEST)) return null;
  cachedSnapshot = JSON.parse(readFileSync(LATEST, 'utf8'));
  return cachedSnapshot;
}

function productKeys(modelIds) {
  return modelIds.map((id) => PRODUCT_BY_MODEL_ID[id]).filter(Boolean);
}

function sortGroups(groups) {
  return groups.sort((a, b) => {
    const ka = `${a.source}::${a.category}`;
    const kb = `${b.source}::${b.category}`;
    const ia = CATEGORY_ORDER_LIST.indexOf(ka);
    const ib = CATEGORY_ORDER_LIST.indexOf(kb);
    if (ia !== -1 || ib !== -1) {
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    }
    return a.source.localeCompare(b.source) || a.category.localeCompare(b.category);
  });
}

function isBetterRecord(candidate, current) {
  if (!current) return true;
  if (candidate.score !== current.score) return candidate.score > current.score;
  return candidate.rank < current.rank;
}

/**
 * Map editorial focus areas to public benchmark categories that are relevant
 * enough to show on the page. Unrelated categories (e.g. SWE-bench on an HR
 * guide) dilute usefulness and confuse searchers.
 */
const FOCUS_CATEGORY_ALLOWLIST = {
  coding: new Set(['code', 'webdev', 'Verified', 'Coding', 'Long Agentic', 'Agentic Coding']),
  writing: new Set(['text', 'Research', 'Design', 'Language']),
  reasoning: new Set(['text', 'Reasoning', 'Research', 'Mathematics']),
  research: new Set(['search', 'text', 'Research', 'Reasoning', 'Data Analysis']),
  business: new Set(['text', 'search', 'Data Analysis', 'Research']),
  students: new Set(['text', 'search', 'Reasoning', 'Research', 'Instruction Following']),
};

export function sharedBenchmarkGroups(modelIds, { focus } = {}) {
  const snapshot = loadBenchmarkSnapshot();
  if (!snapshot?.records?.length) return [];
  const products = productKeys(modelIds);
  if (products.length < 2 || products.length !== modelIds.length) return [];

  const buckets = new Map();
  for (const record of snapshot.records) {
    const product = record.product || resolveProduct(record.modelExactName, record.organization);
    if (!product || !products.includes(product)) continue;
    const key = `${record.source}::${record.category}`;
    if (!buckets.has(key)) buckets.set(key, new Map());
    const byProduct = buckets.get(key);
    const previous = byProduct.get(product);
    if (isBetterRecord(record, previous)) byProduct.set(product, { ...record, product });
  }

  const groups = [];
  for (const [key, byProduct] of buckets) {
    if (products.every((product) => byProduct.has(product))) {
      const [source, category] = key.split('::');
      const rows = products.map((product) => byProduct.get(product));
      groups.push({
        source,
        category,
        label: CATEGORY_LABEL[category] || { en: category, zh: category },
        plain: SOURCE_PLAIN[source] || { en: '', zh: '' },
        retrievedAt: snapshot.retrievedAt,
        publishedAt: rows.map((r) => r.publishedAt).filter(Boolean).sort().at(-1) || null,
        sourceUrl: rows[0].sourceUrl,
        rows,
      });
    }
  }

  const sorted = sortGroups(groups);
  const allow = FOCUS_CATEGORY_ALLOWLIST[focus];
  if (!allow) return sorted;
  const filtered = sorted.filter((group) => allow.has(group.category));
  if (filtered.length) return filtered;
  const chatOnly = sorted.filter((group) => group.category === 'text');
  return chatOnly.length ? chatOnly : sorted;
}

export function hasSharedBenchmarkData(modelIds) {
  return sharedBenchmarkGroups(modelIds).length > 0;
}

/**
 * Coverage matrix for the model-comparison hub: one row per launcher model,
 * one column per public test category that at least `minModels` products
 * appear in. Rows are sorted by Arena General Chat Elo (or test wins & coverage).
 */
export function modelCoverageMatrix(modelIds, minModels = 4) {
  const groups = launcherBenchmarkGroups(modelIds, minModels);
  const products = modelIds.map((id) => PRODUCT_BY_MODEL_ID[id] || FALLBACK_PRODUCT_NAME[id] || id);
  const bestByColumn = groups.map((group) => Math.max(...group.rows.map((row) => row.score)));

  const rows = modelIds.map((id, index) => {
    const product = products[index];
    const cells = groups.map((group) => {
      const candidates = group.rows.filter((row) => row.product === product);
      if (!candidates.length) return null;
      return candidates.reduce((best, row) => (isBetterRecord(row, best) ? row : best), null);
    });
    const arenaTextIdx = groups.findIndex((g) => g.source === 'arena' && g.category === 'text');
    const arenaScore = arenaTextIdx >= 0 && cells[arenaTextIdx] ? cells[arenaTextIdx].score : -1;
    return {
      id,
      product,
      cells,
      arenaScore,
      coverage: cells.filter(Boolean).length,
      wins: cells.filter((cell, colIndex) => cell && cell.score === bestByColumn[colIndex]).length,
    };
  });

  // Sort by Arena General Chat Elo (descending), then wins, then coverage
  rows.sort((a, b) => b.arenaScore - a.arenaScore || b.wins - a.wins || b.coverage - a.coverage);

  return {
    tests: groups.map((group) => ({
      source: group.source,
      category: group.category,
      label: group.label,
      unit: group.rows[0]?.unit || '',
      retrievedAt: group.retrievedAt,
      publishedAt: group.publishedAt,
      sourceUrl: group.sourceUrl,
    })),
    rows,
    covered: rows.filter((row) => row.coverage > 0).length,
    total: rows.length,
    mapped: groups.length,
    retrievedAt: snapshotRetrievedAt(groups),
  };
}

function snapshotRetrievedAt(groups) {
  return groups
    .map((group) => group.retrievedAt)
    .filter(Boolean)
    .sort()
    .at(-1) || null;
}

/**
 * Benchmark groups for the full launcher set. A category is kept when at least
 * `minModels` of the products have a public result in it.
 */
export function launcherBenchmarkGroups(modelIds, minModels = 4) {
  const snapshot = loadBenchmarkSnapshot();
  if (!snapshot?.records?.length) return [];
  const products = productKeys(modelIds);
  if (products.length < minModels) return [];

  const buckets = new Map();
  for (const record of snapshot.records) {
    const product = record.product || resolveProduct(record.modelExactName, record.organization);
    if (!product || !products.includes(product)) continue;
    const key = `${record.source}::${record.category}`;
    if (!buckets.has(key)) buckets.set(key, new Map());
    const byProduct = buckets.get(key);
    const previous = byProduct.get(product);
    if (isBetterRecord(record, previous)) byProduct.set(product, { ...record, product });
  }

  const groups = [];
  for (const [key, byProduct] of buckets) {
    if (byProduct.size < minModels) continue;
    const [source, category] = key.split('::');
    const rows = [...byProduct.values()].sort((a, b) => b.score - a.score || a.rank - b.rank);
    groups.push({
      source,
      category,
      label: CATEGORY_LABEL[category] || { en: category, zh: category },
      plain: SOURCE_PLAIN[source] || { en: '', zh: '' },
      retrievedAt: snapshot.retrievedAt,
      publishedAt: rows.map((r) => r.publishedAt).filter(Boolean).sort().at(-1) || null,
      sourceUrl: rows[0].sourceUrl,
      rows,
    });
  }
  return sortGroups(groups);
}

function familyKey(record) {
  return record.product
    || resolveProduct(record.modelExactName, record.organization)
    || record.modelExactName;
}

/**
 * Full public leaderboard groups (not limited to ModelAny launcher AIs).
 * Each category keeps the top `limit` official rows by score/rank.
 */
export function allModelsBenchmarkGroups(limit = 25) {
  const snapshot = loadBenchmarkSnapshot();
  if (!snapshot?.records?.length) return [];

  const buckets = new Map();
  for (const record of snapshot.records) {
    const key = `${record.source}::${record.category}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push({
      ...record,
      product: record.product || resolveProduct(record.modelExactName, record.organization) || null,
      family: familyKey(record),
    });
  }

  const groups = [];
  for (const [key, list] of buckets) {
    if (!list.length) continue;
    const [source, category] = key.split('::');
    const rows = [...list]
      .sort((a, b) => b.score - a.score || a.rank - b.rank)
      .slice(0, limit);
    groups.push({
      source,
      category,
      label: CATEGORY_LABEL[category] || { en: category, zh: category },
      plain: SOURCE_PLAIN[source] || { en: '', zh: '' },
      retrievedAt: snapshot.retrievedAt,
      publishedAt: rows.map((r) => r.publishedAt).filter(Boolean).sort().at(-1) || null,
      sourceUrl: rows[0].sourceUrl,
      rows,
    });
  }
  return sortGroups(groups);
}

/**
 * Coverage matrix across top public model families (product brand when known,
 * otherwise organization / exact model name). Sorted by Arena General Chat Elo.
 */
export function allModelsCoverageMatrix(limit = 25, minModels = 4) {
  const snapshot = loadBenchmarkSnapshot();
  if (!snapshot?.records?.length) {
    return { tests: [], rows: [], covered: 0, total: 0, mapped: 0, retrievedAt: null };
  }

  const buckets = new Map();
  for (const record of snapshot.records) {
    const key = `${record.source}::${record.category}`;
    if (!buckets.has(key)) buckets.set(key, new Map());
    const family = familyKey(record);
    const previous = buckets.get(key).get(family);
    const next = {
      ...record,
      family,
      product: record.product || resolveProduct(record.modelExactName, record.organization) || family,
    };
    if (isBetterRecord(next, previous)) buckets.get(key).set(family, next);
  }

  const groups = [];
  for (const key of CATEGORY_ORDER_LIST) {
    const byFamily = buckets.get(key);
    if (!byFamily || byFamily.size < minModels) continue;
    const [source, category] = key.split('::');
    const rows = [...byFamily.values()].sort((a, b) => b.score - a.score || a.rank - b.rank);
    groups.push({
      source,
      category,
      label: CATEGORY_LABEL[category] || { en: category, zh: category },
      rows,
      retrievedAt: snapshot.retrievedAt,
      publishedAt: rows.map((r) => r.publishedAt).filter(Boolean).sort().at(-1) || null,
      sourceUrl: rows[0].sourceUrl,
    });
  }
  if (!groups.length) {
    return { tests: [], rows: [], covered: 0, total: 0, mapped: 0, retrievedAt: null };
  }

  const familyRows = new Map();
  for (const [groupIndex, group] of groups.entries()) {
    for (const row of group.rows) {
      if (!familyRows.has(row.family)) {
        familyRows.set(row.family, {
          id: row.family,
          product: row.product || row.family,
          family: row.family,
          cells: Array(groups.length).fill(null),
          arenaScore: -1,
          coverage: 0,
          wins: 0,
        });
      }
      const entry = familyRows.get(row.family);
      entry.cells[groupIndex] = row;
      entry.coverage += 1;
      if (group.source === 'arena' && group.category === 'text') entry.arenaScore = row.score;
    }
  }

  const bestByColumn = groups.map((_, index) => Math.max(
    ...[...familyRows.values()].map((row) => (row.cells[index] ? row.cells[index].score : -Infinity)),
  ));
  for (const row of familyRows.values()) {
    row.wins = row.cells.filter((cell, colIndex) => cell && cell.score === bestByColumn[colIndex]).length;
  }

  const rows = [...familyRows.values()]
    .filter((row) => row.coverage > 0)
    .sort((a, b) => b.arenaScore - a.arenaScore || b.wins - a.wins || b.coverage - a.coverage)
    .slice(0, limit);

  return {
    tests: groups.map((group) => ({
      source: group.source,
      category: group.category,
      label: group.label,
      unit: group.rows[0]?.unit || '',
      retrievedAt: group.retrievedAt,
      publishedAt: group.publishedAt,
      sourceUrl: group.sourceUrl,
    })),
    rows,
    covered: rows.filter((row) => row.coverage > 0).length,
    total: rows.length,
    mapped: groups.length,
    retrievedAt: snapshotRetrievedAt(groups),
  };
}
