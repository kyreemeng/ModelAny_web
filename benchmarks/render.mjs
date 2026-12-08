#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isValidSnapshot, LAUNCHER_PRODUCTS } from './sources.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SNAPSHOT_PATH = join(ROOT, 'benchmarks', 'data', 'latest.json');
const START = '<!-- benchmark-static:start -->';
const END = '<!-- benchmark-static:end -->';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(value, lang) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '-';
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: lang === 'zh' ? 'Asia/Shanghai' : 'UTC',
  }).format(date);
}

/** Display order: Arena human preference first, then LiveBench 2.0 objective suites, then SWE-bench Verified. */
export const CATEGORY_ORDER = {
  arena: ['text', 'code', 'webdev', 'search', 'vision'],
  livebench: ['Coding', 'Reasoning', 'Long Agentic', 'Research', 'Data Analysis', 'Browser', 'Design'],
  swebench: ['Verified'],
};

export const CATEGORY_LABEL = {
  arena: {
    text: { en: 'General Chat', zh: '通用对话' },
    code: { en: 'Coding Preference', zh: '编程偏好' },
    webdev: { en: 'WebDev Arena', zh: 'Web 开发' },
    search: { en: 'Search Arena', zh: '联网搜索' },
    vision: { en: 'Vision & Multimodal', zh: '视觉多模态' },
  },
  livebench: {
    Coding: { en: 'Coding Tasks', zh: '客观编程' },
    Reasoning: { en: 'Reasoning', zh: '逻辑推理' },
    'Long Agentic': { en: 'Long Agentic', zh: '长程智能体' },
    Research: { en: 'Deep Research', zh: '深度研究' },
    'Data Analysis': { en: 'Data Analysis', zh: '数据分析' },
    Browser: { en: 'Browser Use', zh: '浏览器操作' },
    Design: { en: 'UI & Design', zh: '界面设计' },
  },
  swebench: {
    Verified: { en: 'SWE-bench Verified', zh: '真实代码修复' },
  },
};

export const MATRIX_SHORT = {
  arena: {
    text: { en: 'Chat', zh: '对话' },
    code: { en: 'Code', zh: '编程' },
    webdev: { en: 'WebDev', zh: 'Web开发' },
    search: { en: 'Search', zh: '搜索' },
    vision: { en: 'Vision', zh: '视觉' },
  },
  livebench: {
    Coding: { en: 'Coding', zh: '编程' },
    Reasoning: { en: 'Reason', zh: '推理' },
    'Long Agentic': { en: 'Agentic', zh: '智能体' },
    Research: { en: 'Research', zh: '研究' },
    'Data Analysis': { en: 'Data', zh: '数据' },
    Browser: { en: 'Browser', zh: '浏览器' },
    Design: { en: 'Design', zh: '设计' },
  },
  swebench: {
    Verified: { en: 'SWE', zh: 'SWE修复' },
  },
};

const PRODUCT_ZH = {
  ChatGPT: 'ChatGPT',
  Claude: 'Claude',
  Gemini: 'Gemini',
  DeepSeek: 'DeepSeek',
  Grok: 'Grok',
  Kimi: 'Kimi',
  Qwen: '通义千问 Qwen',
  Doubao: '豆包 Doubao',
  GLM: '智谱 GLM',
  Yuanbao: '腾讯元宝',
  Wenxin: '文心 ERNIE',
};

const BRAND_TONE = {
  ChatGPT: '#10A37F',
  Claude: '#D97757',
  Gemini: '#4285F4',
  DeepSeek: '#5B6CFF',
  Grok: '#6B7280',
  Kimi: '#EC4899',
  Qwen: '#F59E0B',
  Doubao: '#06B6D4',
  GLM: '#0EA5E9',
  Yuanbao: '#22C55E',
  Wenxin: '#3B82F6',
};

const LABELS = {
  en: {
    updated: 'Last refreshed',
    schedule: 'Auto-updates every Friday 08:00 (UTC+8)',
    sourcesUnit: 'official sources',
    recordsUnit: 'records',
    fresh: 'Fresh',
    stale: 'Cached',
    boardTitle: 'Interactive Model Leaderboard',
    boardSub: 'Pick any official benchmark below to inspect rankings, exact model versions, and score gaps. Scores remain strictly in each benchmark’s own unit.',
    rankCol: 'Rank',
    modelCol: 'Model family & Exact model version',
    scoreCol: 'Score',
    gapCol: 'Gap to #1',
    votesCol: 'Confidence / Votes',
    votes: 'votes',
    openSource: 'Original leaderboard',
    allModelsLabel: 'All Models (Top 25)',
    scoreTitle: 'All-Model Scorecard Matrix',
    scoreNote: 'Compare the top 25 official model families side by side across all benchmarks. Click any column header to sort. Gold, silver, and bronze mark top-3 finishes within each column; dots mean no public result in that test.',
    familyCol: 'Model family',
    leadersTitle: 'Category Leaders at a Glance',
    leadersNote: 'Top 3 model families in each official benchmark. Click any card to inspect its full leaderboard above.',
    gapToTop: 'gap to #1',
    winsUnit: '#1 finishes',
    published: 'Published',
    warningLabel: 'Refresh notes',
  },
  zh: {
    updated: '最近刷新',
    schedule: '每周五 08:00 自动定时刷新',
    sourcesUnit: '个官方数据源',
    recordsUnit: '条榜单记录',
    fresh: '最新',
    stale: '缓存',
    boardTitle: '主流大模型实时排行榜',
    boardSub: '点击下方任意权威评测维度，快速查看各模型排名、精确模型版本与分差。不同评测保持各自原始计量单位，不强行相加。',
    rankCol: '排名',
    modelCol: '模型家族 · 精确模型版本',
    scoreCol: '得分',
    gapCol: '距第一',
    votesCol: '置信区间 / 投票数',
    votes: '票',
    openSource: '查看官方原榜',
    allModelsLabel: '全部模型 (Top 25)',
    scoreTitle: '全维度打分对比总表',
    scoreNote: '一屏横向对比官方榜单前 25 个模型家族在全部权威测试中的得分与名次，点击任意表头可即时排序。金/银/铜色标出该项前三名；圆点表示暂无公开成绩。',
    familyCol: '模型家族',
    leadersTitle: '各细分榜单前三名速览',
    leadersNote: '每张卡片展示该官方测试的冠亚季军与分差，点击卡片可快速切换到上方完整排行榜。',
    gapToTop: '与第一名的差距',
    winsUnit: '项第一',
    published: '发布于',
    warningLabel: '抓取提示',
  },
};

function displayProduct(product, lang) {
  if (lang === 'zh' && PRODUCT_ZH[product]) return PRODUCT_ZH[product];
  return product;
}

function fmtScore(record) {
  if (record.unit === '%') return `${record.score.toFixed(1)}%`;
  if (record.unit === 'Elo') return Math.round(record.score).toLocaleString('en-US');
  return record.score.toFixed(1);
}

function fmtDelta(leaderScore, record) {
  const gap = leaderScore - record.score;
  if (!(gap > 0.05)) return '—';
  const value = record.unit === 'Elo' ? String(Math.round(gap)) : gap.toFixed(1);
  return `−${value}`;
}

function barPercent(score, minScore, maxScore, unit) {
  if (maxScore <= minScore) return 100;
  if (unit === 'Elo') {
    const floor = Math.max(0, minScore - 35);
    return Math.max(14, Math.min(100, Math.round(((score - floor) / (maxScore - floor)) * 100)));
  }
  return Math.max(8, Math.min(100, Math.round((score / maxScore) * 100)));
}

function bestPerProduct(group) {
  const byProduct = new Map();
  for (const record of group) {
    const family = record.product || record.modelExactName;
    const previous = byProduct.get(family);
    if (!previous || record.score > previous.score || (record.score === previous.score && record.rank < previous.rank)) {
      byProduct.set(family, record);
    }
  }
  return [...byProduct.entries()]
    .map(([family, record]) => ({ family, record }))
    .sort((a, b) => b.record.score - a.record.score || a.record.rank - b.record.rank);
}

function buildGroups(snapshot) {
  const groups = new Map();
  for (const record of snapshot.records) {
    const key = `${record.source}:${record.category}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  const out = [];
  for (const sourceId of Object.keys(CATEGORY_ORDER)) {
    for (const category of CATEGORY_ORDER[sourceId] || []) {
      const group = groups.get(`${sourceId}:${category}`);
      if (group?.length) {
        const sortedAll = [...group].sort((a, b) => b.score - a.score || a.rank - b.rank);
        const products = bestPerProduct(sortedAll);
        const launcherProducts = products.filter(({ family }) => LAUNCHER_PRODUCTS.includes(family));
        out.push({
          id: `${sourceId}:${category}`,
          sourceId,
          category,
          group: sortedAll,
          products,
          launcherProducts,
        });
      }
    }
  }
  return out;
}

function brandDot(family) {
  const color = BRAND_TONE[family] || '#64748B';
  return `<span class="bm-dot" style="background:${color}" aria-hidden="true"></span>`;
}

function statusStripHtml(snapshot, lang, labels) {
  const freshSources = snapshot.sources.filter((source) => source.status === 'fresh').length;
  const pills = snapshot.sources.map((source) => {
    const isFresh = source.status === 'fresh';
    const pub = source.latestPublishedAt ? ` · ${source.latestPublishedAt}` : '';
    return `<a class="bm-src-pill ${isFresh ? 'is-fresh' : 'is-stale'}" href="${esc(source.sourceUrl)}" target="_blank" rel="noopener noreferrer">
              <i class="bm-src-dot" aria-hidden="true"></i>
              <strong>${esc(source.name)}</strong>
              <span>${isFresh ? labels.fresh : labels.stale}${esc(pub)}</span>
            </a>`;
  }).join('\n            ');

  return `<div class="bm-status-bar">
            <div class="bm-status-top">
              <p class="benchmark-updated"><strong>${esc(labels.updated)}:</strong> ${esc(formatDate(snapshot.retrievedAt, lang))} · ${freshSources}/${snapshot.sources.length} ${esc(labels.sourcesUnit)} · ${snapshot.records.length.toLocaleString('en-US')} ${esc(labels.recordsUnit)}</p>
              <span class="bm-schedule-badge">${esc(labels.schedule)}</span>
            </div>
            <div class="bm-src-pills">
              ${pills}
            </div>
          </div>`;
}

function leaderboardHtml(groups, sourceById, lang, labels) {
  const active = groups[0];
  if (!active) return '';
  const source = sourceById.get(active.sourceId);
  const rows = active.group.slice(0, 25).map((record) => ({
    family: record.product || record.organization || record.modelExactName,
    record,
  }));
  const scores = rows.map((item) => item.record.score);
  const maxScore = Math.max(...scores);
  const minScore = Math.min(...scores);
  const activeLabel = CATEGORY_LABEL[active.sourceId]?.[active.category]?.[lang] || active.category;

  const tabsHtml = groups.map((group, idx) => {
    const src = sourceById.get(group.sourceId);
    const short = MATRIX_SHORT[group.sourceId]?.[group.category]?.[lang] || group.category;
    return `<button type="button" class="bm-cat-pill${idx === 0 ? ' is-active' : ''}" data-bm-cat="${esc(group.id)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
              <span class="bm-cat-src">${esc(src?.name || group.sourceId)}</span>
              <span>${esc(short)}</span>
            </button>`;
  }).join('\n            ');

  const bodyRows = rows.map(({ family, record }) => {
    const rank = record.rank;
    const pct = barPercent(record.score, minScore, maxScore, record.unit);
    const delta = fmtDelta(maxScore, record);
    const metaBits = [];
    if (record.confidenceInterval) metaBits.push(`±${record.confidenceInterval}`);
    if (record.sampleSize) metaBits.push(`${Number(record.sampleSize).toLocaleString('en-US')} ${labels.votes}`);
    if (!metaBits.length && record.publishedAt) metaBits.push(record.publishedAt);
    const label = record.product ? displayProduct(record.product, lang) : family;
    return `<tr class="bm-lb-row${rank <= 3 ? ` is-top-${rank}` : ''}">
              <td class="bm-lb-rank"><span class="bm-medal${rank <= 3 ? ` is-${rank}` : ' is-plain'}">${rank}</span></td>
              <td class="bm-lb-model">
                <div class="bm-lb-title">${brandDot(family)}<strong>${esc(label)}</strong></div>
                <div class="bm-lb-exact">${esc(record.modelExactName)}</div>
              </td>
              <td class="bm-lb-bar-cell">
                <div class="bm-lb-score-line">
                  <strong class="bm-lb-score">${esc(fmtScore(record))}</strong>
                  <span class="bm-lb-unit">${esc(record.unit)}</span>
                </div>
                <div class="bm-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
              </td>
              <td class="bm-lb-delta">${esc(delta)}</td>
              <td class="bm-lb-meta">${esc(metaBits.join(' · ') || '—')}</td>
            </tr>`;
  }).join('\n            ');

  return `<section class="bm-board-sec" id="leaderboard" aria-labelledby="bm-board-title">
            <div class="bm-sec-head">
              <div>
                <h2 id="bm-board-title">${esc(labels.boardTitle)}</h2>
                <p class="bm-strip-note">${esc(labels.boardSub)}</p>
              </div>
              <a class="bm-source-link" href="${esc(source?.sourceUrl || '#')}" target="_blank" rel="noopener noreferrer">${esc(labels.openSource)} ↗</a>
            </div>
            <div class="bm-cat-bar" role="tablist" aria-label="${esc(labels.boardTitle)}">
              ${tabsHtml}
            </div>
            <div class="bm-controls">
              <span class="bm-all-models-badge">${esc(labels.allModelsLabel)}</span>
            </div>
            <div class="bm-board-card">
              <div class="bm-board-meta">
                <div>
                  <h3>${esc(source?.name || active.sourceId)} · ${esc(activeLabel)}</h3>
                  <p>${esc(source?.disclaimer?.[lang] || '')}</p>
                </div>
                <span class="bm-chip">${esc(rows[0]?.record.unit || '')}</span>
              </div>
              <div class="bm-matrix-wrap">
                <table class="bm-lb-table">
                  <thead>
                    <tr>
                      <th scope="col">${esc(labels.rankCol)}</th>
                      <th scope="col">${esc(labels.modelCol)}</th>
                      <th scope="col">${esc(labels.scoreCol)}</th>
                      <th scope="col">${esc(labels.gapCol)}</th>
                      <th scope="col">${esc(labels.votesCol)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${bodyRows}
                  </tbody>
                </table>
              </div>
            </div>
          </section>`;
}

function scoreTableHtml(groups, { sourceById, lang, labels }) {
  const tests = groups.map(({ id, sourceId, category, products }) => {
    const source = sourceById.get(sourceId);
    const top3Scores = products.slice(0, 3).map(({ record }) => record.score);
    return {
      id,
      sourceId,
      sourceName: source?.name || sourceId,
      short: MATRIX_SHORT[sourceId]?.[category]?.[lang] || category,
      full: `${source?.name || sourceId} · ${CATEGORY_LABEL[sourceId]?.[category]?.[lang] || category}`,
      unit: products[0]?.record.unit || '',
      best: top3Scores[0] ?? 0,
      second: top3Scores[1] ?? -Infinity,
      third: top3Scores[2] ?? -Infinity,
      scores: new Map(products.map(({ family, record }) => [family, record])),
    };
  });

  const arena = groups.find((group) => group.id === 'arena:text');
  const families = (arena?.products?.length ? arena.products : groups[0]?.products || [])
    .slice(0, 25)
    .map(({ family }) => family);

  const rows = families.map((family) => {
    const arenaText = tests.find((t) => t.id === 'arena:text')?.scores.get(family)?.score ?? -1;
    const wins = tests.filter((t) => {
      const r = t.scores.get(family);
      return r && r.score === t.best;
    }).length;
    const present = tests.filter((t) => t.scores.has(family)).length;
    return { family, arenaText, wins, present };
  }).sort((a, b) => b.arenaText - a.arenaText || b.wins - a.wins || b.present - a.present);

  const headCells = tests.map((test) => (
    `<th scope="col" data-sort-col="${esc(test.id)}" title="${esc(test.full)}"><span class="bm-th-src">${esc(test.sourceName)}</span>${esc(test.short)}${test.unit ? `<span class="bm-score-unit">${esc(test.unit)}</span>` : ''}</th>`
  )).join('');

  const bodyRows = rows.map(({ family, wins, present }) => {
    const cells = tests.map((test) => {
      const record = test.scores.get(family);
      if (!record) return '<td class="bm-score-empty" aria-label="-">·</td>';
      let tier = '';
      if (record.score === test.best) tier = ' is-best is-tier-1';
      else if (record.score >= test.second) tier = ' is-tier-2';
      else if (record.score >= test.third) tier = ' is-tier-3';
      return `<td class="bm-score-cell${tier}" title="${esc(record.modelExactName)}"><span>${esc(fmtScore(record))}</span><em>#${esc(String(record.rank))}</em></td>`;
    }).join('');
    return `<tr>
              <th scope="row" class="bm-score-family">
                <div class="bm-fam-head">${brandDot(family)}<strong>${esc(displayProduct(family, lang))}</strong></div>
                <div class="bm-fam-sub"><span class="bm-score-count">${present}/${tests.length}</span>${wins ? `<span class="bm-score-wins">${wins} ${esc(labels.winsUnit)}</span>` : ''}</div>
              </th>
              ${cells}
            </tr>`;
  }).join('\n            ');

  return `<section class="bm-score-sec" id="scorecard" aria-labelledby="bm-score-title">
            <h2 id="bm-score-title">${esc(labels.scoreTitle)}</h2>
            <p class="bm-strip-note">${esc(labels.scoreNote)}</p>
            <div class="bm-matrix-wrap" role="region" aria-label="${esc(labels.scoreTitle)}" tabindex="0">
              <table class="bm-matrix bm-score-table">
                <caption class="visually-hidden">${esc(labels.scoreTitle)}</caption>
                <thead>
                  <tr>
                    <th scope="col">${esc(labels.familyCol)}</th>
                    ${headCells}
                  </tr>
                </thead>
                <tbody>
                  ${bodyRows}
                </tbody>
              </table>
            </div>
          </section>`;
}

function leaderCard(group, { source, lang, labels }) {
  const { id, sourceId, category, products } = group;
  const list = products;
  const label = CATEGORY_LABEL[sourceId]?.[category]?.[lang] || category;
  const [first, ...rest] = list;
  const leaderScore = first.record.score;
  const runnerRows = rest.slice(0, 2).map(({ family, record }, index) => {
    const rank = index + 2;
    const delta = fmtDelta(leaderScore, record);
    return `<li class="bm-runner">
                  <span class="bm-medal is-${rank}" aria-label="rank ${rank}">${rank}</span>
                  <span class="bm-who"><strong>${esc(displayProduct(family, lang))}</strong><em>${esc(record.modelExactName)}</em></span>
                  <span class="bm-delta" title="${esc(labels.gapToTop)}">${esc(delta)}</span>
                  <span class="bm-val">${esc(fmtScore(record))}</span>
                </li>`;
  }).join('\n                ');
  return `<article class="bm-card" data-jump-cat="${esc(id)}">
              <header class="bm-card-head">
                <p class="bm-card-src">${esc(source?.name || sourceId)}</p>
                <h3>${esc(label)}</h3>
                <span class="bm-chip">${esc(first.record.unit)}</span>
              </header>
              <div class="bm-champ">
                <span class="bm-medal is-1" aria-label="rank 1">1</span>
                <span class="bm-who"><strong>${esc(displayProduct(first.family, lang))}</strong><em>${esc(first.record.modelExactName)}</em></span>
                <span class="bm-champ-score">${esc(fmtScore(first.record))}</span>
              </div>
              <ol class="bm-runners">
                ${runnerRows}
              </ol>
            </article>`;
}

function render(snapshot, lang) {
  const labels = LABELS[lang] || LABELS.en;
  const sourceById = new Map(snapshot.sources.map((source) => [source.id, source]));
  const groups = buildGroups(snapshot);
  if (!groups.length) {
    return `${START}<p class="benchmark-empty">${lang === 'zh' ? '暂无可展示的成绩。' : 'No displayable results in this snapshot yet.'}</p>${END}`;
  }

  const leaderCards = groups.map((group) => leaderCard(group, {
    source: sourceById.get(group.sourceId),
    lang,
    labels,
  })).join('\n            ');

  const warnings = snapshot.refreshWarnings?.length
    ? `<p class="benchmark-warning">${esc(labels.warningLabel)}: ${esc(snapshot.refreshWarnings.join(' | '))}</p>`
    : '';

  return `${START}
          ${statusStripHtml(snapshot, lang, labels)}
          ${leaderboardHtml(groups, sourceById, lang, labels)}
          ${scoreTableHtml(groups, { sourceById, lang, labels })}
          <section class="bm-leaders" aria-labelledby="bm-leaders-title">
            <h2 id="bm-leaders-title">${esc(labels.leadersTitle)}</h2>
            <p class="bm-strip-note">${esc(labels.leadersNote)}</p>
            <div class="bm-grid">
              ${leaderCards}
            </div>
          </section>
          ${warnings}
          ${END}`;
}

async function updatePage(path, snapshot, lang) {
  let html = await readFile(path, 'utf8');
  const replacement = render(snapshot, lang);
  const pattern = new RegExp(`${START}[\\s\\S]*?${END}`);
  if (!pattern.test(html)) throw new Error(`Static benchmark markers missing in ${path}`);
  html = html.replace(pattern, replacement);
  const isoDate = String(snapshot.retrievedAt || '').slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    html = html.replace(/"dateModified":\s*"\d{4}-\d{2}-\d{2}"/, `"dateModified": "${isoDate}"`);
  }
  await writeFile(path, html, 'utf8');
}

export async function renderBenchmarkPages() {
  const snapshot = JSON.parse(await readFile(SNAPSHOT_PATH, 'utf8'));
  if (!isValidSnapshot(snapshot)) throw new Error('Refusing to render an invalid benchmark snapshot');
  await Promise.all([
    updatePage(join(ROOT, 'benchmarks', 'index.html'), snapshot, 'en'),
    updatePage(join(ROOT, 'zh', 'benchmarks', 'index.html'), snapshot, 'zh'),
  ]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await renderBenchmarkPages();
  console.log('Rendered crawlable benchmark HTML for English and Chinese pages.');
}
