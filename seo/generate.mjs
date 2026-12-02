/**
 * Safe programmatic SEO generator.
 *
 * Compare pages are generated only when every model shares public third-party
 * benchmark coverage. Editorial guides provide task-specific selection criteria,
 * official sources, and ModelAny workflows without unsupported rankings.
 *
 * Run: node seo/generate.mjs
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasSharedBenchmarkData, launcherBenchmarkGroups, loadBenchmarkSnapshot, modelCoverageMatrix, PRODUCT_BY_MODEL_ID, sharedBenchmarkGroups } from './data/benchmarks.mjs';
import { DATE, DOWNLOAD, EDGE_STORE_URL, models, SITE } from './data/models.mjs';
import {
  alternativePages,
  bestForPages,
  comparePages,
  freePages,
  KEPT_ALTERNATIVE_SLUGS,
  KEPT_BEST_FOR_SLUGS,
  KEPT_PRICING_SLUGS,
  mergeRedirects,
  pricingPages,
  productPages,
  removedCompareRedirects,
  zhComparePages,
} from './data/pages.mjs';
import { resolveProductCopy } from './data/product-copy.mjs';
import { zhCompareNotes } from './data/zh-compare-notes.mjs';
import { adsenseCode, ahrefsAnalytics } from './chrome.mjs';
import { syncChrome } from './sync-chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CORE_COMPARE_SLUGS = new Set([
  'chatgpt-vs-deepseek',
  'chatgpt-vs-claude',
  'chatgpt-vs-gemini',
  'deepseek-vs-claude',
  'deepseek-vs-gemini',
  'claude-vs-gemini',
]);
const TEST_RECORD_PATH = join(ROOT, 'seo', 'data', 'test-results.json');
const CONTENT_UPDATED = '2026-12-02';
const BENCHMARK_LASTMOD = loadBenchmarkSnapshot()?.retrievedAt?.slice(0, 10) || CONTENT_UPDATED;

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadTests() {
  if (!existsSync(TEST_RECORD_PATH)) return {};
  return JSON.parse(readFileSync(TEST_RECORD_PATH, 'utf8'));
}

function approvedReview(tests, section, slug) {
  const review = tests[`${section}/${slug}`];
  if (!review || review.status !== 'approved' || review.method !== 'editorial-source-review') return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedAt || '')) return null;
  if (!review.summary || !review.methodology || !Array.isArray(review.criteria) || review.criteria.length < 3) return null;
  return review;
}

function resolveModels(ids) {
  return ids.map((id) => {
    if (!models[id]) throw new Error(`Unknown model: ${id}`);
    return models[id];
  });
}

function assetBase(path) {
  return '../'.repeat(path.split('/').length - 1);
}

function writePage(path, content) {
  const fullPath = join(ROOT, path);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content, 'utf8');
}

function modelSources(items) {
  const seen = new Set();
  return items
    .flatMap((model) => model.sources)
    .filter((item) => {
      if (seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    });
}

function sourcesHtml(items, lang) {
  const sources = modelSources(items);
  return `<section class="seo-section" aria-labelledby="sources-heading">
          <h2 id="sources-heading">${lang === 'zh' ? '官方来源与核验时间' : 'Official sources and verification date'}</h2>
          <p>${lang === 'zh'
            ? `下列链接是本页产品身份与套餐信息的官方来源，最后核验于 ${DATE}。价格、可用模型、配额与地区限制可能变化，请在购买或部署前以官网为准。`
            : `The links below are official sources for product identity and plan information, last checked ${DATE}. Pricing, model availability, quotas, and regional access can change; confirm on the provider site before purchasing or deploying.`}</p>
          <ul>
            ${sources.map((item) => `<li><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.label)}</a> - ${item.verifiedAt}</li>`).join('\n            ')}
          </ul>
        </section>`;
}

function formatRetrievedAt(value, lang) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '-';
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function formatScore(score, unit) {
  const n = Number(score);
  if (!Number.isFinite(n)) return String(score);
  const rounded = unit === '%' || unit === 'Elo'
    ? n.toFixed(n % 1 ? 1 : 0)
    : n.toFixed(2).replace(/\.?0+$/, '');
  if (unit === '%') return `${rounded}%`;
  return `${rounded} ${unit}`;
}

function sourceDisplayName(source) {
  if (source === 'arena') return 'Arena';
  if (source === 'swebench') return 'SWE-bench Verified';
  if (source === 'livebench') return 'LiveBench';
  return source;
}

function barWidth(score, rows) {
  const max = Math.max(...rows.map((row) => Number(row.score) || 0), 1);
  return Math.max(8, Math.round((Number(score) / max) * 100));
}

function publicEvidenceHtml(modelIds, lang, focus) {
  const groups = sharedBenchmarkGroups(modelIds, { focus });
  if (!groups.length) return '';
  const hub = lang === 'zh' ? '/zh/benchmarks/' : '/benchmarks/';
  const isZh = lang === 'zh';
  const scopeNote = focus
    ? (isZh
      ? `下列结果已按本页场景优先筛选公开评测类别；不相关类别不会并入结论。`
      : `Results below prefer public benchmark categories relevant to this page’s focus. Unrelated categories are omitted.`)
    : null;

  const wins = new Map();
  for (const group of groups) {
    const ranked = [...group.rows].sort((a, b) => b.score - a.score || a.rank - b.rank);
    const top = ranked[0];
    if (!top) continue;
    const tied = ranked.filter((row) => row.score === top.score).map((row) => row.product);
    for (const product of tied) wins.set(product, (wins.get(product) || 0) + 1);
  }

  const scoreboard = `<div class="cmp-scoreboard" aria-label="${isZh ? '该对共有测试一览' : 'Shared tests at a glance'}">
          ${[...wins.entries()].map(([product, count]) => `<article class="cmp-score-chip">
            <p class="cmp-score-label">${esc(product)}</p>
            <p class="cmp-score-value">${count}</p>
            <p class="cmp-score-note">${isZh ? '在共有测试中分数更高的项目' : 'shared tests with the higher score'}</p>
          </article>`).join('\n          ')}
          <article class="cmp-score-chip cmp-score-chip-muted">
            <p class="cmp-score-label">${isZh ? '共有测试' : 'Shared tests'}</p>
            <p class="cmp-score-value">${groups.length}</p>
            <p class="cmp-score-note">${isZh ? '不同来源的分数不能相加' : 'scores stay in their own units'}</p>
          </article>
        </div>`;

  const toc = groups.length > 3
    ? `<nav class="cmp-toc" aria-label="${isZh ? '跳转到测试' : 'Jump to tests'}"><ol>${groups.map((group, index) => {
      const id = `test-${index}`;
      const sourceName = sourceDisplayName(group.source);
      return `<li><a href="#${id}">${esc(sourceName)} · ${esc(group.label[lang] || group.category)}</a></li>`;
    }).join('')}</ol></nav>`
    : '';

  const blocks = groups.map((group, index) => {
    const ranked = [...group.rows].sort((a, b) => b.score - a.score || a.rank - b.rank);
    const rows = ranked.map((row, rowIndex) => `<tr${rowIndex === 0 ? ' class="cmp-lead-row"' : ''}>
              <th scope="row">${esc(row.product)}</th>
              <td>${esc(row.modelExactName)}</td>
              <td>${esc(String(row.rank))}</td>
              <td>${esc(formatScore(row.score, row.unit))}</td>
              <td>${esc(row.metric)} (${esc(row.unit)})</td>
            </tr>`).join('\n            ');
    const sourceName = sourceDisplayName(group.source);
    const bars = ranked.map((row, rowIndex) => {
      const width = barWidth(row.score, ranked);
      return `<div class="cmp-bar-row${rowIndex === 0 ? ' is-lead' : ''}">
              <div class="cmp-bar-meta">
                <strong>${esc(row.product)}</strong>
                <span>${esc(formatScore(row.score, row.unit))}</span>
              </div>
              <div class="cmp-bar-track" aria-hidden="true"><span class="cmp-bar-fill" style="width:${width}%"></span></div>
              <p class="cmp-bar-version">#${esc(String(row.rank))} · ${esc(row.modelExactName)}</p>
            </div>`;
    }).join('\n            ');
    return `<article class="seo-evidence-card" id="test-${index}">
          <h3>${esc(sourceName)} · ${esc(group.label[lang] || group.category)}</h3>
          <p>${esc(group.plain[lang] || '')}</p>
          <p class="seo-evidence-meta">${isZh ? '数据抓取时间' : 'Retrieved'}: ${esc(formatRetrievedAt(group.retrievedAt, lang))} · <a href="${esc(group.sourceUrl)}" target="_blank" rel="noopener noreferrer">${isZh ? '查看原始排行榜' : 'Open original leaderboard'}</a></p>
          <div class="cmp-bars" role="img" aria-label="${esc(`${sourceName} ${group.label[lang] || group.category}`)}">${bars}</div>
          <div class="seo-table-wrap">
            <table class="seo-table">
              <thead><tr><th>${isZh ? '产品' : 'Product'}</th><th>${isZh ? '精确模型版本' : 'Exact model version'}</th><th>${isZh ? '排名' : 'Rank'}</th><th>${isZh ? '成绩' : 'Score'}</th><th>${isZh ? '指标' : 'Metric'}</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </article>`;
  }).join('\n        ');

  return `<section class="seo-section" aria-labelledby="public-evidence-heading">
          <h2 id="public-evidence-heading">${isZh ? '公开评测怎么说' : 'What public benchmarks show'}</h2>
          <p>${isZh
            ? '下面只展示这些模型共同出现在同一公开评测类别里的结果。不同来源的分数不能相加，也不能据此宣布谁全面更好。'
            : 'Below are results only from public benchmark categories where every model on this page appears together. Scores from different sources cannot be added up, and they do not prove one model is best overall.'}</p>
          ${scopeNote ? `<p>${scopeNote}</p>` : ''}
          ${scoreboard}
          ${toc}
          ${blocks}
          <p><a href="${hub}">${isZh ? '查看按场景整理的全部公开评测数据' : 'Browse all public benchmark data by scenario'}</a></p>
        </section>`;
}

/**
 * Priority Chinese comparison pages get a per-pair differences section built
 * from zh-compare-notes.mjs (dated snapshot evidence + official-site facts +
 * a reader-run test pack). Pages without a note fall back to the shared body.
 */
function zhPairNotesHtml(page, lang) {
  if (lang !== 'zh') return '';
  const note = zhCompareNotes[page.slug];
  if (!note) return '';
  const labeled = (items) => items
    .map((item) => `<li><strong>${esc(item.label)}：</strong>${esc(item.text)}</li>`)
    .join('\n            ');
  const pack = note.testPack.map((task) => `<li>${esc(task)}</li>`).join('\n            ');
  const decision = (note.decision || []).length
    ? `<h3>怎么选：按你的任务落位</h3>
          <ul>
            ${labeled(note.decision)}
          </ul>`
    : '';
  const summaryTable = note.comparisonTable
    ? `<div class="seo-table-wrap">
            <table class="seo-table">
              ${note.comparisonTable.caption ? `<caption>${esc(note.comparisonTable.caption)}</caption>` : ''}
              <thead><tr>${note.comparisonTable.head.map((cell) => `<th scope="col">${esc(cell)}</th>`).join('')}</tr></thead>
              <tbody>${note.comparisonTable.rows.map((row) => `<tr>${row.map((cell, index) => (index === 0 ? `<th scope="row">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`)).join('')}</tr>`).join('\n              ')}</tbody>
            </table>
          </div>`
    : '';
  return `<section class="seo-section" aria-labelledby="pair-differences-heading">
          <h2 id="pair-differences-heading">${esc(note.headline)}</h2>
          ${summaryTable}
          <h3>公开评测快照里的差异</h3>
          <ul>
            ${labeled(note.snapshot)}
          </ul>
          <h3>产品与使用条件的差异</h3>
          <ul>
            ${labeled(note.practical)}
          </ul>
          <h3>建议的同题实测任务</h3>
          <ol>
            ${pack}
          </ol>
          ${decision}
          <p class="seo-note">快照证据的抓取时间与原始来源见下方评测表。实测任务请在你自己的账号上运行；本页提供证据与任务设计，不代你下结论。</p>
        </section>`;
}

function comparisonBody(page, items, lang) {
  const names = items.map((item) => item.name).join(' vs ');
  // Zhen pair pages answer "哪个好用" in the first screen instead of burying the
  // conclusion under every benchmark table. The Chinese pages are the site's
  // highest-CTR market (6.6% average, /zh/free-ai-no-login/ at 26.3%), and that
  // page's pattern is an immediate concrete answer, then the evidence.
  const zhNote = lang === 'zh' ? zhCompareNotes[page.slug] : null;
  const heroAnswer = zhNote
    ? `<p class="cmp-answer">${esc(zhNote.bottomLine)}</p>`
    : '';
  const productRows = items.map((item) => `<tr>
              <th scope="row">${esc(item.name)}</th>
              <td>${esc(item.vendor)}</td>
              <td><a href="${esc(item.productUrl)}" target="_blank" rel="noopener noreferrer">${lang === 'zh' ? '访问产品官网' : 'Visit product site'}</a></td>
              <td>${item.inModelAny ? (lang === 'zh' ? 'ModelAny 当前支持' : 'Currently supported by ModelAny') : (lang === 'zh' ? '当前不在 ModelAny 启动列表中' : 'Not currently in ModelAny launcher')}</td>
            </tr>`).join('\n            ');

  return `<div class="quick-verdict cmp-hero">
          <p class="cmp-kicker">${lang === 'zh' ? '公开证据对照' : 'Public evidence, side by side'}</p>
          <h2>${lang === 'zh' ? '先看共有测试，再自己验证' : 'Read the shared tests, then try the same prompt'}</h2>
          <p>${lang === 'zh'
            ? '本页汇总双方共同出现在同一公开第三方评测中的结果，并标明精确模型版本与原始来源。条形图只比较同一测试内的分数，不能替代你用真实任务亲自试用。'
            : 'This page summarizes results from public third-party benchmarks where both products appear in the same category, with exact model versions and original sources. Charts compare scores inside one test only and do not replace trying the models on your own tasks.'}</p>
        </div>
        ${heroAnswer ? `<section class="seo-section cmp-verdict-first" aria-labelledby="verdict-heading"><h2 id="verdict-heading">先给结论</h2>${heroAnswer}</section>` : ''}
        ${zhPairNotesHtml(page, lang)}
        ${publicEvidenceHtml(page.models, lang)}
        <section class="seo-section">
          <h2>${lang === 'zh' ? '产品入口' : 'Product entry points'}</h2>
          <div class="seo-table-wrap">
            <table class="seo-table">
              <caption>${lang === 'zh' ? `${esc(names)}：官网与支持状态` : `${esc(names)}: official sites and support status`}</caption>
              <thead><tr><th>${lang === 'zh' ? '产品' : 'Product'}</th><th>${lang === 'zh' ? '提供方' : 'Provider'}</th><th>${lang === 'zh' ? '官方入口' : 'Official entry point'}</th><th>ModelAny</th></tr></thead>
              <tbody>${productRows}</tbody>
            </table>
          </div>
        </section>
        <section class="seo-section">
          <h2>${lang === 'zh' ? '亲自试用时可核对的事项' : 'What to verify in your own trial'}</h2>
          <ul>
            <li>${lang === 'zh' ? '对你的真实任务，答案是否准确、完整，以及还需要多少人工修改。' : 'Whether answers to your real tasks are accurate and complete, and how much editing they still need.'}</li>
            <li>${lang === 'zh' ? '当前套餐的配额、价格与地区可用性是否满足长期使用。' : 'Whether the current plan’s quotas, pricing, and regional availability fit long-term use.'}</li>
            <li>${lang === 'zh' ? '隐私条款、登录方式与团队协作是否符合你的工作要求。' : 'Whether privacy terms, sign-in, and team collaboration match your requirements.'}</li>
          </ul>
        </section>
        ${relatedComparisonsHtml(page, lang)}
        ${sourcesHtml(items, lang)}`;
}

function relatedComparisonsHtml(currentPage, lang) {
  const registry = lang === 'zh' ? zhComparePages : comparePages;
  const pages = registry
    .filter((page) => !page.canonicalSlug && page.slug !== currentPage.slug && hasSharedBenchmarkData(page.models))
    .filter((page) => lang === 'zh' || CORE_COMPARE_SLUGS.has(page.slug))
    .slice(0, 6);
  if (!pages.length) return '';
  const prefix = lang === 'zh' ? '/zh/compare/' : '/compare/';
  const pairLinks = pages.map((page) => {
    const names = resolveModels(page.models).map((item) => item.name).join(' vs ');
    return `<li><a href="${prefix}${page.slug}/">${esc(names)}</a></li>`;
  }).join('\n            ');
  // Every pair page points up to the consolidated comparison hub (/ai-chat-comparison/
  // in EN, /zh/compare/ in ZH) so pairwise authority converges onto one hub URL.
  const hubLink = lang === 'zh'
    ? '<li><a href="/zh/compare/">查看全部中文大模型对比主页</a></li>'
    : '<li><a href="/ai-chat-comparison/">AI chat &amp; model comparison hub (11-model matrix + test sheet)</a></li>';
  const workflowLinks = lang === 'zh'
    ? '<li><a href="/zh/ask-multiple-ai-at-once/">同时问多个 AI：一次输入让 11 个官网并排作答</a></li>'
    : [
        '<li><a href="/ask-multiple-ai-at-once/">Ask multiple AI at once with one prompt</a></li>',
        ...(currentPage.models.includes('claude')
          ? ['<li><a href="/continue-chat-in-another-ai/">Continue my conversation with AI across Claude &amp; ChatGPT</a></li>']
          : []),
      ].join('\n            ');
  return `<section class="seo-section" aria-labelledby="related-comparisons-heading">
          <h2 id="related-comparisons-heading">${lang === 'zh' ? '更多有公开证据的模型对比' : 'More evidence-backed model comparisons'}</h2>
          <ul class="seo-index-list">
            ${pairLinks}
            ${hubLink}
            ${workflowLinks}
          </ul>
        </section>`;
}

function displayModelName(item, lang = 'en') {
  if (lang === 'zh') return item.name;
  const enAlias = {
    wenxin: 'Wenxin',
    qwen: 'Qwen',
    doubao: 'Doubao',
    glm: 'GLM',
  };
  return enAlias[item.id] || item.name;
}

/**
 * The full 11-model coverage matrix for the comparison hub.
 *
 * The P2 plan asked for a measured 11-model same-prompt table. ModelAny has not
 * run that test and the site's evidence rule forbids claiming it did, so the
 * table is built from the dated public snapshot instead: one row per launcher
 * model, one column per public test, and a visible dash wherever a model has no
 * public result. That gap is the honest answer to "which of these eleven can I
 * actually compare on public evidence?"—eight of them, in eight categories.
 */
function modelCoverageHtml(lang) {
  const launcher = ['chatgpt', 'claude', 'gemini', 'deepseek', 'grok', 'kimi', 'qwen', 'doubao', 'glm', 'yuanbao', 'wenxin'];
  const matrix = modelCoverageMatrix(launcher, 4);
  if (!matrix.tests.length) return '';
  const isZh = lang === 'zh';
  const nameFor = (row) => {
    if (!isZh) return row.product;
    const zhNames = {
      chatgpt: 'ChatGPT',
      claude: 'Claude',
      gemini: 'Gemini',
      deepseek: 'DeepSeek',
      grok: 'Grok',
      kimi: 'Kimi',
      qwen: '通义千问',
      doubao: '豆包',
      glm: '智谱 GLM',
      yuanbao: '腾讯元宝',
      wenxin: '文小言',
    };
    return zhNames[row.id] || row.product;
  };
  const shortLabel = (test) => {
    const names = {
      Verified: { en: 'SWE-bench', zh: '真实修码' },
      'Agentic Coding': { en: 'Agentic', zh: '智能体' },
      Coding: { en: 'Coding', zh: '编程' },
      Mathematics: { en: 'Math', zh: '数学' },
      Reasoning: { en: 'Reason', zh: '推理' },
      'Data Analysis': { en: 'Data', zh: '数据' },
      'Instruction Following': { en: 'Instruct', zh: '指令' },
      Language: { en: 'Lang', zh: '语言' },
    };
    return names[test.category]?.[lang] || test.category;
  };
  const sourceName = (source) => {
    const names = { swebench: 'SWE-bench Verified', livebench: 'LiveBench', arena: 'Arena' };
    return names[source] || source;
  };
  const head = matrix.tests.map((test) => (
    `<th scope="col" title="${esc(`${sourceName(test.source)} · ${test.label[lang] || test.category}`)}">${esc(shortLabel(test))}</th>`
  )).join('');
  const rowFor = (row) => {
    const bestByColumn = matrix.tests.map((test, index) => (
      Math.max(...matrix.rows.map((other) => (other.cells[index] ? other.cells[index].score : -Infinity)))
    ));
    const cells = row.cells.map((cell, index) => {
      if (!cell) return `<td class="cmp-cov-empty" aria-label="${isZh ? '无公开成绩' : 'no public result'}">·</td>`;
      const isBest = cell.score === bestByColumn[index];
      const value = cell.unit === '%' ? `${cell.score.toFixed(1)}%` : cell.score.toFixed(1);
      return `<td class="cmp-cov-cell${isBest ? ' is-best' : ''}"><span>${esc(value)}</span><em>#${esc(String(cell.rank))}</em></td>`;
    }).join('');
    return `<tr${row.coverage === 0 ? ' class="cmp-cov-unmeasured"' : ''}>
      <th scope="row">${esc(nameFor(row))}${row.wins ? `<span class="cmp-cov-wins">${isZh ? `最高分 × ${row.wins}` : `top score × ${row.wins}`}</span>` : ''}</th>
      ${cells}
    </tr>`;
  };
  const rows = matrix.rows.map(rowFor).join('\n            ');
  const unmeasured = matrix.rows.filter((row) => row.coverage === 0);
  const unmeasuredNote = unmeasured.length
    ? `<p class="seo-note">${isZh
      ? `${unmeasured.map((row) => nameFor(row)).join('、')} 在当前快照里没有公开成绩。这不代表能力不足——公开榜单尚未覆盖这些网页版产品；它们的差别要靠你自己用同一提示词实测。`
      : `${unmeasured.map((row) => nameFor(row)).join(', ')} have no public result in this snapshot. That is not a verdict on capability—the public leaderboards simply do not cover these web products yet. Their differences are for your own same-prompt test to settle.`}</p>`
    : '';
  return `<section class="seo-section" aria-labelledby="coverage-heading">
          <h2 id="coverage-heading">${isZh ? '11 个模型的公开证据覆盖表' : 'Public-evidence coverage for all 11 launcher models'}</h2>
          <p>${isZh
            ? `下表把可对比的 ${matrix.covered}/${matrix.total} 个模型放进同一张表：列为公开测试类别，格内是该模型在这类测试里的最好公开成绩与名次，加粗表示该项最高分。破折号表示当前快照没有公开成绩——不是能力结论，只是尚未被测。抓取时间 ${esc(String(matrix.retrievedAt).slice(0, 10))}。`
            : `This table puts every launcher model next to the same public tests: each column is a benchmark category, each cell is that product's best public configuration with its rank, and bold marks the top score in that column. A dash means the snapshot has no public result for that product—not a verdict on capability, just an unmeasured one. Retrieved ${esc(String(matrix.retrievedAt).slice(0, 10))}.`}</p>
          <div class="seo-table-wrap">
            <table class="seo-table cmp-cov-table">
              <caption>${isZh ? '同一批公开测试下的模型覆盖与最好成绩' : 'Coverage and best public score across the same set of tests'}</caption>
              <thead><tr><th scope="col">${isZh ? '模型' : 'Model'}</th>${head}</tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          <p class="seo-note">${isZh
            ? '同一列内的分数才可直接比较；不同测试的口径不同，不能相加，也不据单列宣布「全面第一」。每个类别的原始排行榜链接见下面对应测试页。'
            : 'Only scores inside one column are comparable. Different tests use different metrics, cannot be added together, and no single column crowns an overall winner. Original leaderboards are linked from each test page below.'}</p>
          ${unmeasuredNote}
        </section>`;
}

function guideCriteria(page, section, items, review, lang) {
  if (page?.criteria?.length) return page.criteria;
  if (review?.criteria?.length) return review.criteria;
  const names = items.map((item) => displayModelName(item, lang)).join(lang === 'zh' ? '、' : ', ');
  const targetName = displayModelName(items[0] || { name: lang === 'zh' ? '该产品' : 'the product', id: '' }, lang);
  const criteria = {
    'best-for': lang === 'zh'
      ? [`用与你目标场景一致的真实任务测试 ${names}，而不是只看品牌知名度。`, '核对输出是否可验证、可编辑，并符合你的隐私或合规要求。', '比较当前套餐、登录方式和协作流程是否适合长期使用。']
      : [`Test ${names} on a real task that matches your use case—not brand familiarity alone.`, 'Check that the output is verifiable, editable, and appropriate for your privacy or compliance needs.', 'Compare the current plan, sign-in flow, and collaboration fit before adopting a tool.'],
    alternatives: lang === 'zh'
      ? [`明确你想替代 ${targetName} 的原因：价格、登录方式、地区、工作流或隐私。`, '逐项检查候选工具是否满足你的筛选条件，而不是只比较品牌热度。', '在迁移前用同一任务保留输入、输出和修改成本的记录。']
      : [`State why you are replacing ${targetName}: price, sign-in, region, workflow, or privacy.`, 'Check each candidate against the stated constraint instead of comparing brand popularity.', 'Before migrating, keep a record of the same task, its output, and how much editing it needed.'],
    free: lang === 'zh'
      ? ['区分免费试用、免费套餐、免登录入口和开放 API——它们并不等价。', '在开始真实工作前，确认官网显示的地区、登录和用量限制。', '不要把免费入口当作生产级 SLA；为关键任务保留人工复核。']
      : ['Distinguish a trial, a free tier, a no-login entry point, and an open API—they are not equivalent.', 'Confirm the region, sign-in, and usage conditions shown on the official site before real work.', 'Do not treat a free entry point as a production SLA; keep human review for important work.'],
    pricing: lang === 'zh'
      ? ['按自己的输入、输出、重试和峰值流量估算成本，而不是只看首页标价。', '核对 API 文档、速率限制、数据处理条款和迁移成本。', '在上线前记录质量、延迟、失败率和实际支出。']
      : ['Estimate cost from your own inputs, outputs, retries, and peak traffic rather than a headline price alone.', 'Check API documentation, rate limits, data-handling terms, and migration cost.', 'Track quality, latency, failures, and actual spend before production rollout.'],
  };
  return criteria[section] || [];
}

function guideIntroduction(page, section, items, lang) {
  const names = items.map((item) => displayModelName(item, lang)).join(lang === 'zh' ? '、' : ', ');
  const target = displayModelName(items[0] || { name: names, id: '' }, lang) || names;
  if (section === 'alternatives') {
    return lang === 'zh'
      ? `本指南说明如何评估 ${target} 的替代方案。重点是把价格、登录、地区、工作流和隐私等约束写成可核对条件，而不是给出脱离场景的“最佳”结论。`
      : `This guide explains how to evaluate alternatives to ${target}. It turns constraints such as price, sign-in, region, workflow, and privacy into checkable conditions—not a claim that any product is best in every case.`;
  }
  if (section === 'free') {
    return lang === 'zh'
      ? `本指南说明免费访问的不同形式（试用、免费套餐、免登录入口与开放 API），并把会变化的地区、配额与条款留给官方页面确认。`
      : `This guide explains the different forms of free access—trials, free tiers, no-login entry points, and open APIs—and leaves changing regional limits, quotas, and terms to the official pages.`;
  }
  if (section === 'pricing') {
    return lang === 'zh'
      ? `本指南侧重成本核对方法：按真实用量估算支出，并交叉检查官方文档与迁移风险，而不是发布很快过期的价格排行。`
      : `This guide focuses on a cost-checking method: estimate spend from real usage, then cross-check official documentation and migration risk—rather than publishing a price ranking that quickly goes stale.`;
  }
  return lang === 'zh'
    ? `本指南把 ${names} 放在同一任务选择框架中，提供决策标准与试用方法，不发布脱离任务条件的绝对排名。`
    : `This guide places ${names} in one task-selection framework. It provides decision criteria and a trial method—not an absolute ranking outside a specific task context.`;
}

function modelAnyWorkflow(page, section, items, lang) {
  const fromPage = items.filter((item) => item.inModelAny).map((item) => displayModelName(item, lang));
  const fallback = Object.values(models).filter((item) => item.inModelAny).map((item) => displayModelName(item, lang)).slice(0, 4);
  const supported = section === 'alternatives' && fromPage.length <= 1 ? fallback : (fromPage.length ? fromPage : fallback);
  const names = supported.join(lang === 'zh' ? '、' : ', ');
  const need = lang === 'zh'
    ? (section === 'alternatives'
      ? `与替代 ${esc(displayModelName(items[0] || { name: '当前工具', id: '' }, lang))} 相关的真实任务`
      : '与你目标场景相符的真实任务')
    : (section === 'alternatives'
      ? `a real task related to replacing ${esc(displayModelName(items[0] || { name: 'your current tool', id: '' }, lang))}`
      : 'a real task that matches your use case');
  return `<section class="seo-section" aria-labelledby="modelany-workflow-heading">
          <h2 id="modelany-workflow-heading">${lang === 'zh' ? '用 ModelAny 做同题验证' : 'Validate the same task with ModelAny'}</h2>
          <p>${lang === 'zh'
            ? `把同一个提示词（对应${need}）发送给 ${esc(names)} 等当前支持的服务，并排检查事实准确性、可执行性与修改成本。ModelAny 只负责打开并填入所选服务；各服务的回答、套餐与数据条款仍由提供方负责。`
            : `Send one prompt for ${need} to ${esc(names)} (and any other services you select), then compare factual accuracy, actionability, and how much editing each result needs. ModelAny only opens and fills the selected services; each provider remains responsible for its answers, plans, and data terms.`}</p>
          <ol>
            <li>${lang === 'zh' ? '写下成功标准，例如可验证性、修改时间和隐私要求。' : 'Write down success criteria such as verifiability, editing time, and privacy requirements.'}</li>
            <li>${lang === 'zh' ? '用同一个输入比较多个可用模型，避免因提示词不同造成误判。' : 'Compare available models with the same input so prompt differences do not distort the result.'}</li>
            <li>${lang === 'zh' ? '记录输出、人工修改和失败情况，再决定长期工作流。' : 'Record the output, human edits, and failures before choosing a long-term workflow.'}</li>
          </ol>
        </section>`;
}

function researchBody(page, section, items, lang = 'en', review = null) {
  const modelIds = page.models || (page.target ? [page.target] : items.map((item) => item.id));
  const evidence = modelIds.length >= 2 && hasSharedBenchmarkData(modelIds)
    ? publicEvidenceHtml(modelIds, lang, page.focus)
    : `<section class="seo-section"><h2>${lang === 'zh' ? '公开评测的适用范围' : 'Where public benchmarks apply'}</h2><p>${lang === 'zh'
      ? '当前公开快照未覆盖本页所有产品的同类测试，因此这里不发布能力排名。请依据本页的选择标准，用真实任务自行验证。'
      : 'The current public snapshot does not cover every product on this page in the same test, so this guide does not publish a capability ranking. Use the selection criteria below and validate with a real task.'}</p><p><a href="${lang === 'zh' ? '/zh/benchmarks/' : '/benchmarks/'}">${lang === 'zh' ? '查看可比较的公开评测数据' : 'Browse comparable public benchmark data'}</a></p></section>`;
  const criteria = guideCriteria(page, section, items, review, lang).map((criterion) => `<li>${esc(criterion)}</li>`).join('\n            ');
  const reviewNote = review
    ? `<p class="seo-note">${lang === 'zh' ? `本页最近编辑审校：${esc(review.reviewedAt)}。` : `Last editorial review: ${esc(review.reviewedAt)}.`}</p>`
    : '';
  const intro = page.intro || guideIntroduction(page, section, items, lang);
  // Broad use-case guides stay live for the queries that already reach them,
  // but route the specific job to the scenario page so the two do not compete
  // for the same intent.
  const scoped = page.relatedNote
    ? `<p class="seo-note">${page.relatedNote}</p>`
    : '';
  return `<div class="quick-verdict">
          <h2>${lang === 'zh' ? '选择框架' : 'Selection framework'}</h2>
          <p>${esc(intro)}</p>
        </div>
        ${scoped}
        <section class="seo-section" aria-labelledby="selection-criteria-heading">
          <h2 id="selection-criteria-heading">${lang === 'zh' ? '选择时要核对什么' : 'What to evaluate'}</h2>
          <ul>${criteria}</ul>
          ${reviewNote}
        </section>
        ${modelAnyWorkflow(page, section, items, lang)}
        ${evidence}
        ${sourcesHtml(items, lang)}`;
}

function faqs(lang) {
  return lang === 'zh'
    ? [
        { q: '本页是否给出绝对排名？', a: '不会。本站只在公开测试条件、原始来源与审校方法可核验时，才呈现限定条件下的结论；不会发布脱离场景的“全面最优”名单。' },
        { q: '价格和套餐信息是否最终有效？', a: '页面会链接官方来源并标注核验日期。购买或部署前，请以提供方官网及你所在地区显示的价格与条款为准。' },
        { q: 'ModelAny 会保存提示词吗？', a: 'ModelAny 采用本地优先设计：草稿、设置与历史保留在浏览器本地；提示词仅发送到你选择的 AI 服务，不会上传到 ModelAny 自有服务器。' },
      ]
    : [
        { q: 'Does this page publish an absolute ranking?', a: 'No. We compare models only where they share the same public test conditions, and we link to the original sources so you can verify. We don\'t publish a “best overall” list outside a stated context.' },
        { q: 'Are pricing and plan details definitive?', a: 'This page links to official sources and verification dates. Confirm the price and terms shown for your region on the provider site before purchasing or deploying.' },
        { q: 'Does ModelAny store prompts?', a: 'ModelAny is local-first: drafts, settings, and history stay in your browser. Prompts are sent only to the AI services you choose and are not uploaded to ModelAny servers.' },
      ];
}

function htmlPage({
  path,
  canonical,
  title,
  description,
  h1,
  body,
  lang = 'en',
  indexable = false,
  breadcrumbs,
  localeHref,
  dateModified = CONTENT_UPDATED,
  pageType = 'Article',
  alternateUrl,
  eyebrow,
  faqItems,
  ctaHeading,
  ctaBody,
  extraSchema,
}) {
  const base = assetBase(path);
  const pageUrl = `${SITE}${canonical}`;
  const robots = indexable ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow, max-image-preview:large, max-snippet:-1';
  const switchHref = localeHref || (lang === 'zh' ? '/' : '/zh/');
  const switchLabel = lang === 'zh' ? 'English' : '中文';
  const switchLang = lang === 'zh' ? 'en' : 'zh';
  const switchHreflang = lang === 'zh' ? 'en' : 'zh-CN';
  const downloadLabel = lang === 'zh' ? '安装扩展' : 'Install extension';
  const ogImage = lang === 'zh' ? `${SITE}/assets/og-image-zh.jpg` : `${SITE}/assets/og-image.jpg`;
  const datePublished = '2026-07-12';
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': pageType,
        '@id': `${pageUrl}#article`,
        headline: h1,
        description,
        datePublished,
        dateModified,
        author: { '@id': `${SITE}/#organization` },
        publisher: { '@id': `${SITE}/#organization` },
        mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
        image: ogImage,
        inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: h1,
        description,
        isPartOf: { '@id': `${SITE}/#website` },
        breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: ogImage,
          width: 1200,
          height: 630,
        },
        inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
        datePublished,
        dateModified,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: breadcrumbs.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: `${SITE}${item.href}`,
        })),
      },
    ],
  };
  if (extraSchema) schema['@graph'].push(extraSchema);
  const crumbHtml = breadcrumbs.map((item, index) => (
    index === breadcrumbs.length - 1
      ? `<li aria-current="page">${esc(item.name)}</li>`
      : `<li><a href="${item.href}">${esc(item.name)}</a></li>`
  )).join('\n          ');
  const resolvedFaqs = (faqItems && faqItems.length ? faqItems : faqs(lang));
  const faqHtml = resolvedFaqs.map((item) => `<details class="faq-item"><summary><span>${esc(item.q)}</span></summary><div class="faq-answer"><div class="faq-answer-inner"><p>${esc(item.a)}</p></div></div></details>`).join('\n          ');
  const resolvedEyebrow = eyebrow || (dateModified === DATE
    ? `${lang === 'zh' ? '公开评测快照' : 'Public benchmark snapshot'}: ${DATE}`
    : `${lang === 'zh' ? '内容更新' : 'Content updated'}: ${dateModified}`);
  const resolvedCtaHeading = ctaHeading || (lang === 'zh' ? '用同一提示词比较多个模型' : 'Compare multiple models with one prompt');
  const resolvedCtaBody = ctaBody || (lang === 'zh'
    ? `ModelAny 是免费的浏览器扩展，源码公开可审阅，已在 <a href="${DOWNLOAD}" target="_blank" rel="noopener noreferrer">Chrome 网上应用店</a> 与 <a href="${EDGE_STORE_URL}" target="_blank" rel="noopener noreferrer">Microsoft Edge 加载项</a> 上架。草稿、设置与历史保留在浏览器本地。`
    : `ModelAny is a free, source-available browser extension (the code is public on GitHub for auditing) listed on the <a href="${DOWNLOAD}" target="_blank" rel="noopener noreferrer">Chrome Web Store</a> and <a href="${EDGE_STORE_URL}" target="_blank" rel="noopener noreferrer">Microsoft Edge Add-ons</a>. Drafts, settings, and history remain in your browser.`);
  if (canonical.startsWith('/pricing')) {
    schema['@graph'].push({
      '@type': 'SoftwareApplication',
      '@id': `${SITE}/#software`,
      name: 'ModelAny',
      applicationCategory: 'BrowserExtension',
      operatingSystem: 'Chrome, Edge',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    });
  }
  const hreflangBlock = alternateUrl
    ? `
  <link rel="alternate" hreflang="en" href="${lang === 'zh' ? `${SITE}${alternateUrl}` : pageUrl}">
  <link rel="alternate" hreflang="zh-CN" href="${lang === 'zh' ? pageUrl : `${SITE}${alternateUrl}`}">
  <link rel="alternate" hreflang="x-default" href="${lang === 'zh' ? `${SITE}${alternateUrl}` : pageUrl}">`
    : `
  <link rel="alternate" hreflang="${lang === 'zh' ? 'zh-CN' : 'en'}" href="${pageUrl}">
  <link rel="alternate" hreflang="x-default" href="${pageUrl}">`;
  const themeToggleBtn = `<button class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode" type="button">
        <svg class="icon-moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        <svg class="icon-sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
      </button>`;
  const globeIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
  const mobileNav = `
    <div class="nav-actions">
      ${themeToggleBtn}
      <a href="${switchHref}" data-locale-switch="${switchLang}" class="locale-switch locale-switch-compact" lang="${switchHreflang}" aria-current="false">${globeIcon}<span>${switchLabel}</span></a>
      <a href="${DOWNLOAD}" data-download-cta class="btn btn-primary btn-pill nav-cta">${downloadLabel}</a>
      <button class="menu-toggle" id="menu-toggle" aria-label="${lang === 'zh' ? '切换导航菜单' : 'Toggle menu'}" aria-expanded="false" aria-controls="nav-menu">
        <span class="menu-bar"></span>
        <span class="menu-bar"></span>
        <span class="menu-bar"></span>
      </button>
    </div>`;
  const analytics = indexable ? `
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-CX4BMB7829"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-CX4BMB7829');
  </script>
  <script defer src="https://cdn.vercel-insights.com/v1/script.js"></script>` : '';

  return `<!DOCTYPE html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#FDFDFB">
  <meta name="color-scheme" content="light dark">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="ModelAny">
  <meta name="robots" content="${robots}">
  <meta name="googlebot" content="${robots}">
  <link rel="canonical" href="${pageUrl}">${hreflangBlock}
  <meta property="og:type" content="article">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(h1)}">
  <meta property="og:site_name" content="ModelAny">
  <meta property="og:locale" content="${lang === 'zh' ? 'zh_CN' : 'en_US'}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="twitter:image:alt" content="${esc(h1)}">
  <link rel="icon" type="image/png" sizes="32x32" href="${base}assets/favicon-32.png">
  <link rel="apple-touch-icon" sizes="180x180" href="${base}assets/apple-touch-icon.png">
  <link rel="manifest" href="${base}site.webmanifest">
  <script>
    (function() {
      var stored = localStorage.getItem('modelany-theme');
      if (stored) {
        document.documentElement.setAttribute('data-theme', stored);
      }
    })();
  </script>
  <link rel="stylesheet" href="${base}styles.css">
  <link rel="stylesheet" href="${base}seo-pages.css">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  ${ahrefsAnalytics()}
  ${adsenseCode()}
</head>
<body class="seo-page locale-${lang}">
  <a href="#main" class="skip-link">${lang === 'zh' ? '跳到主要内容' : 'Skip to main content'}</a>
  <header class="site-header"><div class="container nav-container">
    <a href="${lang === 'zh' ? '/zh/' : '/'}" class="brand" aria-label="ModelAny ${lang === 'zh' ? '首页' : 'home'}"><img src="${base}assets/favicon-192.png" alt="" class="brand-icon" width="36" height="36"><span class="brand-text">ModelAny</span></a>
    <nav class="nav-menu" id="nav-menu" aria-label="${lang === 'zh' ? '主导航' : 'Primary navigation'}">${lang === 'zh' ? '<a href="/zh/compare/">模型对比</a>' : '<a href="/ai-chat-comparison/">Compare</a>'}<a href="${lang === 'zh' ? '/zh/benchmarks/' : '/benchmarks/'}">${lang === 'zh' ? '评测数据' : 'Benchmarks'}</a><a href="${switchHref}" data-locale-switch="${switchLang}" class="locale-switch nav-menu-locale" hreflang="${switchHreflang}" lang="${switchHreflang}">${globeIcon}<span>${switchLabel}</span></a><a href="${DOWNLOAD}" data-download-cta>${downloadLabel}</a></nav>${mobileNav}
  </div></header>
  <main id="main" class="seo-main"><div class="container seo-container">
    <nav class="seo-breadcrumb" aria-label="Breadcrumb"><ol>${crumbHtml}</ol></nav>
    <article class="seo-article">
      <header class="seo-header"><p class="seo-eyebrow">${esc(resolvedEyebrow)}</p><h1>${esc(h1)}</h1></header>
      ${body}
      <section class="seo-section" aria-labelledby="faq-heading"><h2 id="faq-heading">${lang === 'zh' ? '常见问题' : 'Frequently asked questions'}</h2><div class="faq-list">${faqHtml}</div></section>
      <section class="seo-cta"><h2>${esc(resolvedCtaHeading)}</h2><p>${resolvedCtaBody}</p><a href="${DOWNLOAD}" data-download-cta class="btn btn-primary btn-pill">${downloadLabel}</a></section>
    </article>
  </div></main>
  <footer class="site-footer"><div class="container footer-container"><div class="footer-brand"><span>ModelAny</span></div><nav class="footer-links" aria-label="${lang === 'zh' ? '页脚导航' : 'Footer navigation'}">${lang === 'zh'
    ? `<a href="/zh/">首页</a><a href="/zh/compare/">模型对比</a><a href="/zh/ask-multiple-ai-at-once/">同时问多个AI</a><a href="/zh/free-ai-no-login/">免登录免费AI</a><a href="/zh/benchmarks/">评测数据</a><a href="/zh/privacy.html">隐私</a>`
    : `<a href="/">Home</a><a href="/ai-chat-comparison/">Compare</a><a href="/ask-multiple-ai-at-once/">Ask multiple AI</a><a href="/benchmarks/">Benchmarks</a><a href="/best-for/">Best AI by task</a><a href="/alternatives/">Alternatives</a><a href="/privacy.html">Privacy</a>`}<a href="${switchHref}" data-locale-switch="${switchLang}">${switchLabel}</a><a href="${DOWNLOAD}" data-download-cta>${downloadLabel}</a></nav></div></footer>
  <script src="${base}locale.js" defer></script>
  <script src="${base}download.js" defer></script>
  <script src="${base}script.js" defer></script>
${analytics}
  <button class="scroll-top" id="scroll-top" aria-label="Scroll to top" type="button">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>
  </button>
  <div class="mobile-cta-bar">
    <a href="${DOWNLOAD}" data-download-cta class="btn btn-primary btn-pill">${downloadLabel}</a>
  </div>
</body>
</html>`;
}

const TITLE_TOKENS = {
  ai: 'AI',
  api: 'API',
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  deepseek: 'DeepSeek',
  gemini: 'Gemini',
  perplexity: 'Perplexity',
  copilot: 'Copilot',
  github: 'GitHub',
  javascript: 'JavaScript',
  java: 'Java',
  python: 'Python',
  leetcode: 'LeetCode',
  powerpoint: 'PowerPoint',
  excel: 'Excel',
  sql: 'SQL',
  hr: 'HR',
  llm: 'LLM',
  vs: 'vs',
  ide: 'IDE',
  sla: 'SLA',
  qwen: 'Qwen',
  kimi: 'Kimi',
  glm: 'GLM',
  doubao: 'Doubao',
  wenxin: 'Wenxin',
  windsurf: 'Windsurf',
  cursor: 'Cursor',
  mistral: 'Mistral',
  llama: 'Llama',
  grok: 'Grok',
};

function titleCase(text) {
  const smallWords = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with', 'without']);
  const parts = String(text).split(/\s+/).filter(Boolean);
  return parts
    .map((token, index) => {
      const lower = token.toLowerCase();
      if (TITLE_TOKENS[lower]) return TITLE_TOKENS[lower];
      if (/^\d{4}$/.test(token)) return token;
      if (index > 0 && smallWords.has(lower)) return lower;
      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .join(' ');
}

const SECTION_LABELS = {
  compare: { en: 'Compare', zh: '评测对比' },
  'best-for': { en: 'Best for', zh: '场景选型' },
  alternatives: { en: 'Alternatives', zh: '替代方案' },
  free: { en: 'Free', zh: '免费指南' },
  pricing: { en: 'Pricing', zh: '定价指南' },
};

function sectionLabel(section, lang = 'en') {
  return SECTION_LABELS[section]?.[lang] || titleCase(section);
}

function guideMetaDescription(page, section, items, review, lang) {
  if (page.description) return page.description;
  if (review?.summary) return review.summary;
  const names = items.map((item) => displayModelName(item, lang)).join(lang === 'zh' ? '、' : ', ');
  const topic = titleCase(page.keyword);
  const target = displayModelName(items[0] || { name: names, id: '' }, lang);
  if (lang === 'zh') {
    if (section === 'alternatives') return `${topic}：用可核对条件评估 ${target || names} 的替代方案，并附官方来源与同题验证方法。`;
    if (section === 'free') return `${topic}：区分试用、免费套餐、免登录入口与开放 API，并说明如何核对官方条件。`;
    if (section === 'pricing') return `${topic}：按真实用量估算成本，并交叉检查官方文档与迁移风险。`;
    return `${topic}：用同一提示词比较 ${names}。含选择标准、官方来源与可核验的公开评测范围。`;
  }
  if (section === 'alternatives') return `${topic}: evaluate replacements for ${target || names} with clear constraints, official sources, and a same-prompt trial.`;
  if (section === 'free') return `${topic}: tell trials, free tiers, no-login entry points, and open APIs apart—then verify official conditions.`;
  if (section === 'pricing') return `${topic}: estimate cost from real usage, then cross-check official docs and migration risk.`;
  return `${topic}: compare ${names} on the same prompt. Criteria, official sources, and verifiable benchmark scope.`;
}

function generateCompare(page, prefix = 'compare', lang = 'en') {
  const items = resolveModels(page.models);
  if (page.canonicalSlug) return null;
  if (!hasSharedBenchmarkData(page.models)) return null;
  const canonical = `/${prefix}/${page.slug}/`;
  const path = `${prefix}/${page.slug}/index.html`;
  const indexable = prefix === 'compare' ? CORE_COMPARE_SLUGS.has(page.slug) : true;
  const names = items.map((item) => item.name).join(' vs ');
  const groups = sharedBenchmarkGroups(page.models);
  const h1 = lang === 'zh' ? `${names}：公开评测分数对照` : `${names}: scores, charts, and public benchmarks`;
  const defaultTitle = lang === 'zh'
    ? `${names} 对比：哪个更好用？| ModelAny`
    : `${names}: Benchmarks & Live Test | ModelAny`;
  const description = page.serpDescription || (lang === 'zh'
    ? `${names}哪个好用？公开评测对照 + 同一提示词实测。共 ${groups.length} 项共有测试、精确模型版本与条形图，分数不合成总排名。`
    : `${names} on ${groups.length} shared public benchmarks with charts and versions—then retest with your own prompt side by side. Free.`);
  const retrievedAt = groups
    .map((group) => group.retrievedAt)
    .filter(Boolean)
    .sort()
    .at(-1);
  const lastmod = retrievedAt ? String(retrievedAt).slice(0, 10) : CONTENT_UPDATED;
  const datasetNames = items.map((item) => displayModelName(item, lang)).join(lang === 'zh' ? '和' : ' and ');
  const datasetSources = groups
    .map((group) => sourceDisplayName(group.source))
    .filter((item, index, all) => all.indexOf(item) === index)
    .join(lang === 'zh' ? '和' : ' and ');
  // Dataset descriptions have their own 50–5000 character constraint and must
  // not reuse the much shorter search-result descriptions above.
  const datasetDescription = lang === 'zh'
    ? `这是一份${datasetNames}的公开评测快照，汇总${datasetSources}的 ${groups.length} 项共有测试。页面列明精确模型版本、各项原始分数、来源链接与抓取日期；不同测试的分数只在本测试内比较，不合成总排名。`
    : `This is a public benchmark snapshot for ${datasetNames}, drawing on ${groups.length} shared tests from ${datasetSources}. It lists exact model versions, each score in its original unit, source links and retrieval dates. Different tests are compared only within their own scale and are not combined into an overall ranking.`;
  // A page whose same-slug counterpart exists in the other language is a true
  // translation pair: emit reciprocal hreflang alternates for it. Compare hubs
  // are paired (/compare/ <-> /zh/compare/). ZH-only pairs fall back to the
  // opposite-language hub for the locale switch.
  const counterpartRegistry = lang === 'zh' ? comparePages : zhComparePages;
  const counterpart = counterpartRegistry.find((item) => item.slug === page.slug && !item.canonicalSlug);
  const alternateUrl = counterpart ? `/${lang === 'zh' ? 'compare' : 'zh/compare'}/${page.slug}/` : undefined;
  return {
    path,
    url: canonical,
    indexable,
    lastmod,
    content: htmlPage({
      path,
      canonical,
      title: page.serpTitle || defaultTitle,
      description,
      h1,
      lang,
      body: comparisonBody(page, items, lang),
      indexable,
      dateModified: lastmod,
      localeHref: alternateUrl || (lang === 'zh' ? '/ai-chat-comparison/' : '/zh/compare/'),
      alternateUrl,
      breadcrumbs: [
        { name: lang === 'zh' ? '首页' : 'Home', href: lang === 'zh' ? '/zh/' : '/' },
        { name: lang === 'zh' ? '模型对比' : 'AI Chat Comparison', href: lang === 'zh' ? '/zh/compare/' : '/ai-chat-comparison/' },
        { name: names, href: canonical },
      ],
      extraSchema: {
        '@type': 'Dataset',
        '@id': `${SITE}${canonical}#dataset`,
        name: h1,
        description: datasetDescription,
        dateModified: lastmod,
        creator: {
          '@type': 'Organization',
          '@id': `${SITE}/#organization`,
          name: 'ModelAny',
          url: SITE,
        },
        license: 'https://creativecommons.org/licenses/by/4.0/',
        isAccessibleForFree: true,
        measurementTechnique: groups.map((group) => sourceDisplayName(group.source)).filter((item, i, arr) => arr.indexOf(item) === i),
        variableMeasured: groups.map((group) => group.label[lang] || group.category),
      },
    }),
  };
}

function renderCopySections(sections) {
  return sections.map((block) => {
    const paragraphs = (block.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('');
    let list = '';
    if (block.list?.length) {
      const tag = block.listOrdered ? 'ol' : 'ul';
      list = `<${tag}>${block.list.map((item) => `<li>${esc(item)}</li>`).join('')}</${tag}>`;
    }
    // Sections may carry a data table (used by the 11-model same-prompt sheet).
    let table = '';
    if (block.table) {
      const prompt = block.table.prompt
        ? `<div class="seo-prompt"><p>${esc(block.table.prompt)}</p></div>`
        : '';
      const head = block.table.head.map((cell) => `<th>${esc(cell)}</th>`).join('');
      const rows = block.table.rows.map((row) => `<tr>${row
        .map((cell, index) => (index === 0 ? `<th scope="row">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`))
        .join('')}</tr>`).join('\n              ');
      table = `${prompt}<div class="seo-table-wrap">
            <table class="seo-table">
              ${block.table.caption ? `<caption>${esc(block.table.caption)}</caption>` : ''}
              <thead><tr>${head}</tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`;
    }
    return `<section class="seo-section" aria-labelledby="${esc(block.id)}-heading">
          <h2 id="${esc(block.id)}-heading">${esc(block.heading)}</h2>
          ${paragraphs}
          ${list}
          ${table}
        </section>`;
  }).join('\n        ');
}

function launcherEvidenceHtml(modelIds, lang) {
  const groups = launcherBenchmarkGroups(modelIds, 4);
  if (!groups.length) return '';
  const blocks = groups.map((group) => {
    const rows = [...group.rows].sort((a, b) => b.score - a.score || a.rank - b.rank).map((row) => `<tr>
              <th scope="row">${esc(row.product)}</th>
              <td>${esc(row.modelExactName)}</td>
              <td>${esc(String(row.rank))}</td>
              <td>${esc(String(row.score))}${row.unit === '%' ? '%' : ''}</td>
              <td>${esc(row.metric)} (${esc(row.unit)})</td>
            </tr>`).join('\n            ');
    const sourceName = group.source === 'arena' ? 'Arena' : group.source === 'swebench' ? 'SWE-bench Verified' : group.source === 'livebench' ? 'LiveBench' : group.source;
    return `<article class="seo-evidence-card">
          <h3>${esc(sourceName)} · ${esc(group.label[lang] || group.category)}</h3>
          <p>${esc(group.plain[lang] || '')}</p>
          <p class="seo-evidence-meta">${lang === 'zh' ? '数据抓取时间' : 'Retrieved'}: ${esc(formatRetrievedAt(group.retrievedAt, lang))} · <a href="${esc(group.sourceUrl)}" target="_blank" rel="noopener noreferrer">${lang === 'zh' ? '查看原始排行榜' : 'Open original leaderboard'}</a></p>
          <div class="seo-table-wrap">
            <table class="seo-table">
              <thead><tr><th>${lang === 'zh' ? '产品' : 'Product'}</th><th>${lang === 'zh' ? '精确模型版本' : 'Exact model version'}</th><th>${lang === 'zh' ? '排名' : 'Rank'}</th><th>${lang === 'zh' ? '成绩' : 'Score'}</th><th>${lang === 'zh' ? '指标' : 'Metric'}</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </article>`;
  }).join('\n        ');

  return `<section class="seo-section" aria-labelledby="public-evidence-heading">
          <h2 id="public-evidence-heading">${lang === 'zh' ? '对比表：最新公开测试结果' : 'The comparison table: latest public test results'}</h2>
          <p>${lang === 'zh'
            ? '下表汇总 ModelAny 可直达的模型在公开测试中的最新结果，按测试分组。每张表只列出在该项测试中有公开成绩的模型——缺席的模型直接留空，不同测试的分数不能相加。精确版本与抓取时间一并列出，便于区分新旧代次。'
            : 'Below are the current public results for the models ModelAny can reach, grouped by test. Each table lists only the models with a public result in that exact test—models without one are omitted, and scores from different tests cannot be added up. Exact model versions and retrieval dates are shown so newer generations are not judged against older ones.'}</p>
          ${blocks}
          <p>Prefer one test per model pair with methodology notes? <a href="/benchmarks/">Browse all public benchmark snapshots by scenario</a>, or open a pair such as <a href="/compare/chatgpt-vs-claude/">ChatGPT vs Claude</a>, <a href="/compare/chatgpt-vs-deepseek/">ChatGPT vs DeepSeek</a> or <a href="/compare/chatgpt-vs-gemini/">ChatGPT vs Gemini</a>.</p>
        </section>`;
}

function comparePairCardsHtml(pages, section = 'compare', lang = 'en') {
  return pages.map((page) => {
    const names = Array.isArray(page.models) && page.models.length
      ? resolveModels(page.models).map((item) => item.name).join(' vs ')
      : titleCase(page.keyword);
    const groups = Array.isArray(page.models) ? sharedBenchmarkGroups(page.models) : [];
    const wins = new Map();
    for (const group of groups) {
      const ranked = [...group.rows].sort((a, b) => b.score - a.score || a.rank - b.rank);
      const top = ranked[0];
      if (!top) continue;
      const tied = ranked.filter((row) => row.score === top.score);
      for (const row of tied) wins.set(row.product, (wins.get(row.product) || 0) + 1);
    }
    const lead = [...wins.entries()].sort((a, b) => b[1] - a[1])[0];
    const leadNote = lead
      ? (lang === 'zh'
        ? `${lead[0]} 在 ${lead[1]}/${groups.length} 项共有测试中分数更高`
        : `${lead[0]} higher on ${lead[1]}/${groups.length} shared tests`)
      : (lang === 'zh' ? '查看共有测试分数' : 'Open shared-test scores');
    const snapshot = groups[0]?.retrievedAt ? String(groups[0].retrievedAt).slice(0, 10) : '';
    return `<a class="cmp-hub-card" href="/${section}/${page.slug}/">
            <strong>${esc(names)}</strong>
            <span class="cmp-hub-stat">${groups.length} ${lang === 'zh' ? '项共有测试' : 'shared tests'}</span>
            <span>${esc(leadNote)}</span>
            ${snapshot ? `<span class="cmp-hub-date">${lang === 'zh' ? '快照' : 'snapshot'} ${esc(snapshot)}</span>` : ''}
          </a>`;
  }).join('');
}

/**
 * Consolidated comparison hub (/ai-chat-comparison/): merges the pairwise scorecards
 * from /compare/, the 11-model benchmark coverage matrix and blank 9-column worksheet
 * from /compare-ai-models/, and the per-test leaderboards + 5-step method.
 */
function aiChatComparisonBody(page, items, lang) {
  const coverage = modelCoverageHtml(lang);
  const evidence = launcherEvidenceHtml(page.models, lang);
  const publishablePairs = comparePages.filter((p) => !p.canonicalSlug && hasSharedBenchmarkData(p.models));
  const pairCards = comparePairCardsHtml(publishablePairs, 'compare', 'en');
  const worksheetRows = [
    'ChatGPT',
    'Claude',
    'Gemini',
    'DeepSeek',
    'Grok',
    'Kimi',
    'Qwen',
    'Doubao',
    'GLM (ChatGLM)',
    'Tencent Yuanbao',
    'Wenxiaoyan (ERNIE)',
  ].map((name) => `<tr><th scope="row">${esc(name)}</th><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('\n              ');

  return `<div class="quick-verdict cmp-hero">
          <p class="cmp-kicker">AI chat &amp; model comparison hub</p>
          <h2>Compare AI models with dated public benchmarks—and your own prompt</h2>
          <p>Whether you search for an <strong>AI chat comparison</strong>, want to <strong>compare AI models</strong> across coding, reasoning and writing, or need an honest <strong>AI model comparison table</strong> for ChatGPT, Claude, Gemini, DeepSeek, Grok, Kimi, Qwen, Doubao and GLM, rankings built from cherry-picked demos fail the moment you test a real task. A comparison only holds up when every model receives <strong>the identical prompt</strong>, answers are judged <strong>side by side</strong>, and public benchmark scores stay separated by test with exact model versions.</p>
          <p>This hub consolidates all three layers in one place: the 11-model public-evidence coverage matrix, head-to-head pairwise scorecards, and a blank same-prompt worksheet you can run in one click with ModelAny.</p>
        </div>
        ${coverage}
        <section class="seo-section" aria-labelledby="pairwise-comparisons-heading">
          <h2 id="pairwise-comparisons-heading">Head-to-head AI model comparisons (shared public tests)</h2>
          <p>Each comparison below pairs two models only in public benchmark categories where both appear together—Arena human preference votes, SWE-bench Verified real-issue patches, and LiveBench objective tasks—with bar charts, exact model versions and source links. For three-way checks, run <a href="/chatgpt-vs-claude-vs-gemini-same-prompt/">ChatGPT vs Claude vs Gemini on the same prompt</a>.</p>
          <div class="cmp-hub-grid">${pairCards}</div>
        </section>
        ${evidence}
        <section class="seo-section" aria-labelledby="method-heading">
          <h2 id="method-heading">How to compare AI models on your own prompt: 5-step workflow</h2>
          <ol>
            <li><strong>Fix the task first.</strong> Pick a real deliverable—fix a failing test, draft a client reply, audit a SQL query—and write down what a usable answer must contain before reading any model.</li>
            <li><strong>Freeze one prompt.</strong> Word it once and send the identical text everywhere. Retyping per tab introduces wording drift that measures your typing, not the models.</li>
            <li><strong>Send to every selected model at once.</strong> Use <a href="/ask-multiple-ai-at-once/">ModelAny to ask multiple AI at once</a>—ChatGPT, Claude, Gemini, DeepSeek, Grok, Kimi, Qwen, Doubao, GLM, Tencent Yuanbao and Wenxiaoyan—under your own official accounts.</li>
            <li><strong>Score on four checkable axes.</strong> Factual accuracy, instruction compliance, edit cost (minutes to fix), and elapsed time. For a dedicated rubric, see the <a href="/side-by-side-ai-comparison/">side-by-side AI comparison method</a>.</li>
            <li><strong>Re-run on a second task type before standardizing.</strong> One prompt is a single data point; two or three distinct tasks reveal which model consistently saves editing time.</li>
          </ol>
        </section>
        <section class="seo-section" aria-labelledby="scorecard-heading">
          <h2 id="scorecard-heading">Blank 11-model same-prompt worksheet — fill in your own run</h2>
          <p>This worksheet is intentionally blank: ModelAny does not pre-fill synthetic rankings across all eleven web apps. Copy the narrow verification prompt below verbatim, record the exact model string shown in each UI picker, and score one row at a time.</p>
          <div class="seo-prompt"><p>"In 150 words or fewer: why can a database index make some queries slower? Name one case where adding an index hurts, give me one check I can run to see the effect, and end with the single assumption your answer depends on."</p></div>
          <div class="seo-table-wrap">
            <table class="seo-table">
              <caption>Blank same-prompt worksheet — record live versions and scores after you run the prompt</caption>
              <thead><tr><th>Model / site</th><th>Version shown in UI</th><th>Date tested</th><th>Account tier</th><th>Factual accuracy (1-5)</th><th>Instruction compliance (1-5)</th><th>Edit cost (1-5)</th><th>Time (s)</th><th>Notes: inventions, hedges or omissions</th></tr></thead>
              <tbody>${worksheetRows}</tbody>
            </table>
          </div>
          <p class="seo-note">Record the exact UI model version every time—silent model updates invalidate undated comparisons faster than anything else.</p>
        </section>
        <section class="seo-section" aria-labelledby="oneclick-heading">
          <h2 id="oneclick-heading">One prompt box instead of eleven browser tabs</h2>
          <p>ModelAny is a free, local-first Chrome and Edge extension that sends one prompt to up to 11 official AI sites under your existing logins—no API key, no credit pack, and no ModelAny server in the middle. When one provider hits a cap mid-test, you can <a href="/chatgpt-usage-limit-workaround/">bypass the ChatGPT message limit</a> by <a href="/continue-chat-in-another-ai/">continuing your conversation with AI</a> in Claude, Gemini or DeepSeek with context intact, or export the finished run to Markdown, Word or PDF.</p>
          <p>Next steps: <a href="/ask-multiple-ai-at-once/">Ask multiple AI at once</a> · <a href="/side-by-side-ai-comparison/">Side-by-side AI comparison rubric</a> · <a href="/benchmarks/">Public AI benchmarks by scenario</a>.</p>
        </section>`;
}

/** Upsert a "guides in this set" block so weight flows between parent, children and siblings. */
function guideSetHtml({ parentPage, childPages, siblingPages }, relatedHrefs, lang) {
  const blocks = [];
  if (childPages.length) {
    const links = childPages.map((p) => `<li><a href="/${p.slug}/">${esc(p.h1)}</a></li>`).join('\n            ');
    blocks.push(`<section class="seo-section" aria-labelledby="guide-set-heading">
          <h2 id="guide-set-heading">${lang === 'zh' ? '本组指南' : 'Guides in this set'}</h2>
          <p>${lang === 'zh' ? '每篇指南只负责一个具体问题，并从页内链接回本页。' : 'Each guide below owns one specific job and links back to this page.'}</p>
          <ul class="seo-index-list">
            ${links}
          </ul>
        </section>`);
  }
  const upLinks = [
    ...(parentPage ? [`<li><a href="/${parentPage.slug}/">${esc(parentPage.h1)}</a></li>`] : []),
    ...siblingPages
      .filter((p) => !relatedHrefs.has(`/${p.slug}/`))
      .map((p) => `<li><a href="/${p.slug}/">${esc(p.h1)}</a></li>`),
  ];
  if (upLinks.length) {
    blocks.push(`<section class="seo-section" aria-labelledby="related-guides-heading">
          <h2 id="related-guides-heading">${lang === 'zh' ? '同组相关指南' : 'Related guides in this set'}</h2>
          <ul class="seo-index-list">
            ${upLinks.join('\n            ')}
          </ul>
        </section>`);
  }
  return blocks.join('\n        ');
}

function productBody(page, items, lang, copy) {  if (copy) {
    const leadParas = (copy.lead || []).map((p) => `<p>${esc(p)}</p>`).join('');
    const related = (copy.related || [])
      .map((item) => `<li><a href="${esc(item.href)}">${esc(item.label)}</a></li>`)
      .join('\n            ');
    const evidence = copy.includeEvidence ? publicEvidenceHtml(page.models, lang) : '';
    const sources = copy.includeEvidence ? sourcesHtml(items, lang) : '';
    return `<div class="quick-verdict"><h2>${esc(copy.leadHeading)}</h2>${leadParas}</div>
        ${renderCopySections(copy.sections || [])}
        <section class="seo-section" aria-labelledby="install-heading">
          <h2 id="install-heading">${lang === 'zh' ? '安装入口' : 'Get the extension'}</h2>
          <p>${lang === 'zh'
            ? '请从与当前浏览器对应的官方商店安装。草稿、设置、历史与记忆库留在本机；提示词只发送到你勾选的 AI 官网。'
            : 'Install from the official store for your browser. Drafts, settings, history and memory stay on your device; prompts go only to the AI sites you select.'}</p>
          <p><a href="${DOWNLOAD}" target="_blank" rel="noopener noreferrer">Chrome Web Store</a> · <a href="${EDGE_STORE_URL}" target="_blank" rel="noopener noreferrer">Microsoft Edge Add-ons</a></p>
        </section>
        <section class="seo-section" aria-labelledby="next-step-heading">
          <h2 id="next-step-heading">${lang === 'zh' ? '相关页面' : 'Related pages'}</h2>
          <ul class="seo-index-list">
            ${related}
          </ul>
        </section>
        ${evidence}
        ${sources}`;
  }

  const supported = items.filter((item) => item.inModelAny).map((item) => displayModelName(item, lang)).join(lang === 'zh' ? '、' : ', ');
  const browserExtension = page.intent === 'browser-extension';
  const heading = browserExtension
    ? (lang === 'zh' ? '装在现有浏览器里的多模型工具' : 'Multi-model tools inside your current browser')
    : (lang === 'zh' ? '把选型变成可重复的同题对比' : 'Make model choice a repeatable same-prompt check');
  const intro = browserExtension
    ? (lang === 'zh'
      ? `ModelAny 是 Chrome 与 Microsoft Edge 扩展，把同一提示词发到你勾选的官网。当前启动列表包括 ${supported}。`
      : `ModelAny is a Chrome and Microsoft Edge extension that sends one prompt to the official sites you select. The launcher currently includes ${supported}.`)
    : (lang === 'zh'
      ? '不要把不同提示词下的零散回答当成结论。先固定任务与合格标准，再并排检查事实、修改成本与各站点限制。'
      : 'Do not treat answers from different prompts as comparable. Fix the task and success criteria first, then review facts, edit cost and each site’s limits side by side.');
  return `<div class="quick-verdict"><h2>${heading}</h2><p>${intro}</p></div>
        <section class="seo-section" aria-labelledby="workflow-heading">
          <h2 id="workflow-heading">${lang === 'zh' ? '建议步骤' : 'Suggested steps'}</h2>
          <ol>
            <li>${lang === 'zh' ? '写下真实任务、输入材料与合格标准。' : 'Write the real task, inputs and success criteria.'}</li>
            <li>${lang === 'zh' ? '在 ModelAny 中勾选要对比的服务，使用同一提示词。' : 'In ModelAny, select the services to compare and use one prompt.'}</li>
            <li>${lang === 'zh' ? '并排检查事实、可执行性、修改成本与各服务条款。' : 'Review facts, actionability, edit cost and each service’s terms side by side.'}</li>
          </ol>
        </section>
        <section class="seo-section" aria-labelledby="install-heading">
          <h2 id="install-heading">${lang === 'zh' ? '安装入口' : 'Get the extension'}</h2>
          <p>${lang === 'zh' ? '请从与当前浏览器对应的官方商店安装。草稿、设置与历史留在浏览器本地；提示词只发送到你勾选的 AI 官网。' : 'Install from the official store for your browser. Drafts, settings and history stay in the browser; prompts go only to the AI sites you select.'}</p>
          <p><a href="${DOWNLOAD}" target="_blank" rel="noopener noreferrer">Chrome Web Store</a> · <a href="${EDGE_STORE_URL}" target="_blank" rel="noopener noreferrer">Microsoft Edge Add-ons</a></p>
        </section>
        ${publicEvidenceHtml(page.models, lang)}
        ${sourcesHtml(items, lang)}`;
}

function generateProductPage(page) {
  const lang = page.lang || 'en';
  const prefix = page.pathPrefix ? `${page.pathPrefix}/` : '';
  const canonical = `/${prefix}${page.slug}/`;
  const path = `${prefix}${page.slug}/index.html`;
  const items = resolveModels(page.models);
  const copy = resolveProductCopy(page.slug, lang);
  const h1 = page.h1;
  const description = page.description;
  const ctaBody = copy?.ctaBody
    ? `${esc(copy.ctaBody)} <a href="${DOWNLOAD}" target="_blank" rel="noopener noreferrer">${lang === 'zh' ? 'Chrome 网上应用店' : 'Chrome Web Store'}</a> · <a href="${EDGE_STORE_URL}" target="_blank" rel="noopener noreferrer">Microsoft Edge Add-ons</a>`
    : undefined;
  // Tree wiring: every child links up to its parent, every parent lists its
  // children, siblings cross-link—so weight converges up the tree instead of
  // scattering across an unordered mesh.
  const parentPage = page.parent && lang === 'en'
    ? productPages.find((p) => p.slug === page.parent && !p.pathPrefix) || null
    : null;
  const childPages = lang === 'en' && !page.pathPrefix
    ? productPages.filter((p) => p.parent === page.slug && !p.pathPrefix)
    : [];
  const siblingPages = parentPage
    ? productPages.filter((p) => p.parent === page.parent && p.slug !== page.slug && !p.pathPrefix)
    : [];
  const relatedHrefs = new Set((copy?.related || []).map((item) => item.href));
  const treeHtml = guideSetHtml({ parentPage, childPages, siblingPages }, relatedHrefs, lang);
  // In EN, /ai-chat-comparison/ embeds the 11-model matrix directly inside
  // aiChatComparisonBody; in ZH, /zh/compare-ai-models/ continues to render it.
  const coverage = page.slug === 'compare-ai-models' && lang === 'zh' ? modelCoverageHtml(lang) : '';
  const body = (page.special === 'ai-chat-comparison'
    ? aiChatComparisonBody(page, items, lang)
    : productBody(page, items, lang, copy)) + (coverage ? `\n        ${coverage}` : '') + (treeHtml ? `\n        ${treeHtml}` : '');
  const breadcrumbs = parentPage
    ? [
        { name: 'Home', href: '/' },
        { name: parentPage.h1, href: `/${parentPage.slug}/` },
        { name: h1, href: canonical },
      ]
    : [
        { name: lang === 'zh' ? '首页' : 'Home', href: lang === 'zh' ? '/zh/' : '/' },
        { name: h1, href: canonical },
      ];
  const resolvedAlternateUrl = page.alternateUrl !== undefined ? page.alternateUrl : page.localePath;
  return {
    path,
    url: canonical,
    indexable: true,
    lastmod: CONTENT_UPDATED,
    content: htmlPage({
      path,
      canonical,
      title: page.title || `${h1} | ModelAny`,
      description,
      h1,
      lang,
      indexable: true,
      dateModified: CONTENT_UPDATED,
      localeHref: page.localePath || (lang === 'zh' ? '/' : '/zh/'),
      alternateUrl: resolvedAlternateUrl,
      eyebrow: copy?.eyebrow ? `${copy.eyebrow} · ${CONTENT_UPDATED}` : undefined,
      faqItems: copy?.faqs,
      ctaHeading: copy?.ctaHeading,
      ctaBody,
      body,
      breadcrumbs,
    }),
  };
}

function bestForTitle(h1, items) {
  // Google truncates titles around 60 characters: keep the target keyword
  // first, list at most three models, and keep the brand suffix only when the
  // whole string stays inside the safe window.
  const names = items
    .slice(0, 3)
    .map((item) => displayModelName(item).replace(/^Microsoft /, ''))
    .join(', ');
  const base = `${h1}: ${names}`;
  return base.length + 11 <= 60 ? `${base} | ModelAny` : base;
}

/**
 * Cross-section related links for guide pages. Guide sections used to link
 * only to their own hub; these descriptive-anchor links let crawlers and
 * readers move between task guides, pair comparisons, and alternatives.
 */
function relatedGuidesHtml(page, section, items) {
  const modelIds = items.map((item) => item.id);
  const links = [];
  const seen = new Set();
  const push = (href, label) => {
    if (!href || seen.has(href) || href === `/${section}/${page.slug}/`) return;
    seen.add(href);
    links.push({ href, label });
  };

  // A two-model guide links to pairs sharing both models; a single-model
  // guide (alternatives) links to evidence pairs that include its target.
  const pairPages = comparePages.filter((p) => !p.canonicalSlug
    && p.models.length === 2
    && (modelIds.length >= 2
      ? p.models.every((id) => modelIds.includes(id))
      : p.models.includes(modelIds[0])));
  for (const p of pairPages.slice(0, 2)) {
    const pairNames = resolveModels(p.models).map((item) => item.name).join(' vs ');
    push(`/compare/${p.slug}/`, `${pairNames}: public benchmark comparison`);
  }

  const focus = page.focus;
  if (focus) {
    const focusGuides = bestForPages.filter((p) => p.focus === focus && KEPT_BEST_FOR_SLUGS.has(p.slug) && p.slug !== page.slug);
    for (const p of focusGuides.slice(0, 2)) push(`/best-for/${p.slug}/`, titleCase(p.keyword));
    const altGuides = alternativePages.filter((p) => p.focus === focus && KEPT_ALTERNATIVE_SLUGS.has(p.slug) && p.slug !== page.slug);
    for (const p of altGuides.slice(0, 2)) push(`/alternatives/${p.slug}/`, titleCase(p.keyword));
  }

  if (section === 'alternatives') {
    const targetGuides = bestForPages.filter((p) => KEPT_BEST_FOR_SLUGS.has(p.slug)).slice(0, 2);
    for (const p of targetGuides) {
      if (!links.some((l) => l.href === `/best-for/${p.slug}/`)) push(`/best-for/${p.slug}/`, titleCase(p.keyword));
    }
    // Sibling alternatives would otherwise be reachable only from the hub,
    // which left eleven of them sitting on a single inbound link.
    const siblings = alternativePages.filter((p) => KEPT_ALTERNATIVE_SLUGS.has(p.slug) && p.slug !== page.slug);
    const offset = Math.max(0, alternativePages.findIndex((p) => p.slug === page.slug));
    for (let i = 0; i < Math.min(3, siblings.length); i += 1) {
      const p = siblings[(offset + i) % siblings.length];
      push(`/alternatives/${p.slug}/`, titleCase(p.keyword));
    }
  }

  if (section === 'pricing') {
    // Same fix for the pricing cluster: it had no cross-links at all.
    const siblings = pricingPages.filter((p) => KEPT_PRICING_SLUGS.has(p.slug) && p.slug !== page.slug);
    const offset = Math.max(0, pricingPages.findIndex((p) => p.slug === page.slug));
    for (let i = 0; i < Math.min(3, siblings.length); i += 1) {
      const p = siblings[(offset + i) % siblings.length];
      push(`/pricing/${p.slug}/`, titleCase(p.keyword));
    }
  }

  push('/ai-chat-comparison/', 'AI chat & model comparison hub');
  push('/ask-multiple-ai-at-once/', 'Ask multiple AI at once with one prompt');
  push('/benchmarks/', 'AI model benchmarks by scenario');
  push('/ai-browser-extension/', 'ModelAny browser extension overview');

  if (links.length < 3) return '';
  const list = links.slice(0, 5).map((link) => `<li><a href="${link.href}">${esc(link.label)}</a></li>`).join('\n            ');
  return `<section class="seo-section" aria-labelledby="related-guides-heading">
          <h2 id="related-guides-heading">Related guides</h2>
          <ul class="seo-index-list">
            ${list}
          </ul>
        </section>`;
}

function generateDraft(page, section, items, tests, lang = 'en') {
  const canonical = `/${section}/${page.slug}/`;
  const path = `${section}/${page.slug}/index.html`;
  const review = approvedReview(tests, section, page.slug);
  // Thin template pages stay live but are served with noindex: they keep
  // working for humans and old links without competing for crawl budget
  // against the pages that earn clicks or have unique copy.
  const indexable = section === 'best-for'
    ? KEPT_BEST_FOR_SLUGS.has(page.slug)
    : section === 'alternatives'
      ? KEPT_ALTERNATIVE_SLUGS.has(page.slug)
      : section === 'pricing'
        ? KEPT_PRICING_SLUGS.has(page.slug)
        : true;
  const h1 = page.h1 || (lang === 'zh' ? page.keyword : titleCase(page.keyword));
  const names = items.map((item) => displayModelName(item, lang)).join(lang === 'zh' ? '、' : ', ');
  const title = page.title || (lang === 'zh'
    ? `${h1} | ModelAny`
    : section === 'best-for'
      ? bestForTitle(h1, items)
      : `${h1} | ModelAny`);
  const description = guideMetaDescription(page, section, items, review, lang);
  return {
    path,
    url: canonical,
    indexable,
    lastmod: review?.reviewedAt || CONTENT_UPDATED,
    content: htmlPage({
      path,
      canonical,
      title,
      description,
      h1,
      lang,
      body: `${researchBody(page, section, items, lang, review)}${['best-for', 'alternatives', 'free', 'pricing'].includes(section) ? relatedGuidesHtml(page, section, items) : ''}`,
      indexable,
      dateModified: review?.reviewedAt || CONTENT_UPDATED,
      breadcrumbs: [
        { name: lang === 'zh' ? '首页' : 'Home', href: lang === 'zh' ? '/zh/' : '/' },
        { name: sectionLabel(section, lang), href: `/${section}/` },
        { name: h1, href: canonical },
      ],
    }),
  };
}

function generateHub(section, label, pages, lang = 'en', title, options = {}) {
  const canonical = `/${section}/`;
  const path = `${section}/index.html`;
  const publishablePages = pages.filter((page) => !page.canonicalSlug);
  // A pruned section only links to the pages that still participate in search;
  // noindexed drafts stay reachable from old URLs, but the hub should not
  // endorse pages it withdrew from Google.
  const keptSlugs = section === 'best-for'
    ? KEPT_BEST_FOR_SLUGS
    : section === 'alternatives'
      ? KEPT_ALTERNATIVE_SLUGS
      : section === 'pricing'
        ? KEPT_PRICING_SLUGS
        : null;
  const listablePages = keptSlugs
    ? publishablePages.filter((page) => keptSlugs.has(page.slug))
    : publishablePages;
  const links = listablePages.map((page) => {
    const linkLabel = lang === 'zh' ? page.keyword : titleCase(page.keyword);
    return `<li><a href="/${section}/${page.slug}/">${esc(linkLabel)}</a></li>`;
  }).join('');
  const zhLinks = listablePages.map((page) => {
    const names = Array.isArray(page.models) && page.models.length
      ? resolveModels(page.models).map((item) => item.name).join(' vs ')
      : titleCase(page.keyword);
    return `<li><a href="/${section}/${page.slug}/">${esc(names)} 公开评测对比</a></li>`;
  }).join('');
  const compareCards = comparePairCardsHtml(listablePages, section, lang);
  const indexable = listablePages.length > 0;
  const hubCopy = {
    'best-for': 'Practical guides for choosing an AI workflow by task. Each page covers what to evaluate, where public benchmarks apply, and how to validate the same prompt.',
    alternatives: 'Guides for replacing a current AI tool based on clear constraints—without claiming a universal ranking.',
    free: 'Guides to free access, free tiers, no-login options, and official conditions that can vary by region.',
    pricing: 'Cost-planning guides focused on your usage patterns, official documentation, and migration risk.',
  };
  const compareBody = lang === 'zh'
    ? `<div class="quick-verdict cmp-hero"><p class="cmp-kicker">公开证据对照</p><h2>先看分数图，再谈选择</h2><p>下面每个对比页只使用两个模型共同出现在同一公开评测类别里的结果，并配上条形图、精确模型版本与抓取时间。不同来源的分数不能相加，也不把任何单一分数当作「全面第一」。</p></div><section class="seo-section"><h2>已发布的模型对比</h2><div class="cmp-hub-grid">${compareCards}</div></section><section class="seo-section"><h2>三方对比怎么读</h2><p>「ChatGPT vs Gemini vs Claude」这类三方搜索没有现成的三方榜单可引用，只能拆成三条两两对比。请分别阅读它们的共有评测类别，再用同一提示词亲自验证，而不是把三个分数合成一个总排名。</p><ul class="seo-index-list"><li><a href="/zh/compare/chatgpt-vs-claude/">ChatGPT vs Claude</a></li><li><a href="/zh/compare/chatgpt-vs-gemini/">ChatGPT vs Gemini</a></li><li><a href="/zh/compare/claude-vs-gemini/">Claude vs Gemini</a></li></ul></section><section class="seo-section"><h2>用同一提示词自行验证</h2><p>先固定任务与合格标准，再并排检查事实、修改成本与各站点限制。</p><ul class="seo-index-list"><li><a href="/zh/ask-multiple-ai-at-once/">同时问多个 AI：一次提问让 11 个官网并排作答</a></li><li><a href="/zh/compare-ai-models/">对比大模型：同一提示词并排验证</a></li><li><a href="/zh/benchmarks/">按场景查看全部公开评测数据</a></li><li><a href="/zh/ai-browser-extension/">AI 浏览器插件说明</a></li></ul></section><section class="seo-section"><h2>这些对比页如何审校</h2><p>每页保留原始排行榜链接、抓取时间、指标口径、精确模型版本与测试局限。</p><p><a href="/zh/benchmarks/">浏览按场景整理的全部公开评测数据</a></p></section>`
    : `<div class="quick-verdict cmp-hero"><p class="cmp-kicker">Evidence first</p><h2>See the scores, then pick a pair</h2><p>Every comparison below uses results where the models appear in the same public benchmark category. Charts, exact model versions, and source links stay on the page. Metrics stay separate, and no single score is treated as a universal ranking.</p></div><section class="seo-section"><h2>Published AI model comparisons</h2><div class="cmp-hub-grid">${compareCards}</div></section><section class="seo-section"><h2>ChatGPT vs Gemini vs Claude</h2><p>Searches for three-way comparisons still resolve to pairwise evidence. Read each shared-benchmark page, then run the same prompt in ModelAny instead of treating a single blended score as a ranking.</p><ul class="seo-index-list"><li><a href="/compare/chatgpt-vs-claude/">ChatGPT vs Claude</a></li><li><a href="/compare/chatgpt-vs-gemini/">ChatGPT vs Gemini</a></li><li><a href="/compare/claude-vs-gemini/">Claude vs Gemini</a></li></ul></section><section class="seo-section"><h2>Try the same prompt yourself</h2><p>Define a repeatable task, compare answers side by side, and review editing cost before choosing a workflow.</p><ul class="seo-index-list"><li><a href="/ai-chat-comparison/">AI chat &amp; model comparison hub</a></li><li><a href="/side-by-side-ai-comparison/">Side-by-side AI comparison workflow</a></li><li><a href="/ai-browser-extension/">ChatGPT Chrome extension for comparing models</a></li></ul></section><section class="seo-section"><h2>How these comparisons are reviewed</h2><p>Each page preserves the source leaderboard, retrieval time, metric, exact model version, and stated test limitations.</p><p><a href="/benchmarks/">Browse all benchmark snapshots by scenario</a></p></section>`;
  const foldBody = lang === 'zh'
    ? `<div class="quick-verdict"><h2>按意图浏览</h2><p>${esc(options.zhIntro || `${label} 页面各自对应一个明确的搜索与选择意图。`)}</p></div><section class="seo-section"><h2>${label}</h2><ul class="seo-index-list">${zhLinks}</ul></section><section class="seo-section"><h2>使用说明</h2><p>价格、可用性与模型行为都可能变化。请打开官方来源，用代表性任务实测，并在重要决策上保留人工复核。</p></section>`
    : '';
  const hubLastmod = section === 'compare' || section === 'zh/compare' ? BENCHMARK_LASTMOD : CONTENT_UPDATED;
  return {
    path,
    url: canonical,
    indexable,
    lastmod: hubLastmod,
    content: htmlPage({
      path,
      canonical,
      title: title || `${label} | ModelAny`,
      description: indexable
        ? (options.description || hubCopy[section] || 'Compare ChatGPT, Claude, Gemini and DeepSeek on shared public tests with scores, charts, exact model versions, and original sources. Scores are not combined into one ranking.')
        : `${label} guide hub.`,
      h1: label,
      lang,
      indexable,
      pageType: 'CollectionPage',
      body: section === 'compare'
        ? compareBody
        : lang === 'zh'
          ? foldBody
        : `<div class="quick-verdict"><h2>Browse by intent</h2><p>${esc(hubCopy[section] || `${label} pages are organized around a distinct search and product-selection intent.`)}</p></div><section class="seo-section"><h2>${label}</h2><ul class="seo-index-list">${links}</ul></section><section class="seo-section"><h2>Use these guides responsibly</h2><p>Availability, prices, and model behavior can change. Open the official sources, test a representative task, and keep human review for decisions with meaningful impact.</p></section>`,
      breadcrumbs: lang === 'zh'
        ? [{ name: '首页', href: '/zh/' }, { name: label, href: canonical }]
        : [{ name: 'Home', href: '/' }, { name: label, href: canonical }],
      localeHref: options.localeHref,
      alternateUrl: options.alternateUrl,
      dateModified: hubLastmod,
    }),
  };
}

function writeRedirectConfig() {
  const vercelPath = join(ROOT, 'vercel.json');
  const existing = existsSync(vercelPath) ? JSON.parse(readFileSync(vercelPath, 'utf8')) : {};
  const pairRedirects = comparePages
    .filter((page) => page.canonicalSlug)
    .flatMap((page) => [
      {
        source: `/compare/${page.slug}`,
        destination: `/compare/${page.canonicalSlug}/`,
        permanent: true,
      },
      {
        source: `/compare/${page.slug}/`,
        destination: `/compare/${page.canonicalSlug}/`,
        permanent: true,
      },
    ]);
  const redirects = [
    { source: '/index.html', destination: '/', permanent: true },
    ...pairRedirects,
    ...removedCompareRedirects,
    ...mergeRedirects,
  ];
  writeFileSync(vercelPath, `${JSON.stringify({ ...existing, redirects }, null, 2)}\n`, 'utf8');
}

function pruneRemovedCompareDirs() {
  const keep = new Set([
    ...comparePages.filter((page) => !page.canonicalSlug).map((page) => `compare/${page.slug}`),
    ...zhComparePages.filter((page) => !page.canonicalSlug).map((page) => `zh/compare/${page.slug}`),
  ]);
  // mergeRedirects fold duplicate free/alternatives URLs into one survivor per
  // intent; their directories must not linger as unredirected static copies.
  const pruneTargets = new Set([
    ...removedCompareRedirects.map((item) => item.source.replace(/\/$/, '').replace(/^\//, '')),
    ...comparePages.filter((page) => page.canonicalSlug).map((page) => `compare/${page.slug}`),
    ...mergeRedirects.map((item) => item.source.replace(/\/$/, '').replace(/^\//, '')),
  ]);
  for (const rel of pruneTargets) {
    const prunable = rel === 'compare' || rel === 'compare-ai-models' || rel === 'zh/compare' || rel === 'free'
      || rel.startsWith('compare/') || rel.startsWith('zh/compare/')
      || rel.startsWith('free/') || rel.startsWith('alternatives/');
    if (!prunable) continue;
    if (keep.has(rel)) continue;
    const full = join(ROOT, rel);
    if (rel === 'compare' || rel === 'zh/compare') {
      // Keep child pair directories (e.g. compare/chatgpt-vs-claude/) intact;
      // only remove the hub index.html when the hub itself is redirected.
      const hub = join(full, 'index.html');
      if (existsSync(hub)) rmSync(hub, { force: true });
    } else if (rel === 'free' || rel === 'compare-ai-models') {
      if (existsSync(full)) rmSync(full, { recursive: true, force: true });
    } else if (existsSync(full)) {
      rmSync(full, { recursive: true, force: true });
    }
  }
}

function writeSitemap(records) {
  const indexable = records.filter((record) => record.indexable);
  const entries = [
    { url: '/', lastmod: CONTENT_UPDATED },
    { url: '/zh/', lastmod: CONTENT_UPDATED },
    { url: '/benchmarks/', lastmod: BENCHMARK_LASTMOD },
    { url: '/zh/benchmarks/', lastmod: BENCHMARK_LASTMOD },
    { url: '/privacy.html', lastmod: CONTENT_UPDATED },
    { url: '/zh/privacy.html', lastmod: CONTENT_UPDATED },
    ...indexable.map((record) => ({
      url: record.url,
      lastmod: record.lastmod || CONTENT_UPDATED,
    })),
  ];
  const languagePairs = {
    '/': { en: '/', zh: '/zh/' },
    '/zh/': { en: '/', zh: '/zh/' },
    '/benchmarks/': { en: '/benchmarks/', zh: '/zh/benchmarks/' },
    '/zh/benchmarks/': { en: '/benchmarks/', zh: '/zh/benchmarks/' },
    '/privacy.html': { en: '/privacy.html', zh: '/zh/privacy.html' },
    '/zh/privacy.html': { en: '/privacy.html', zh: '/zh/privacy.html' },
    '/ai-browser-extension/': { en: '/ai-browser-extension/', zh: '/zh/ai-browser-extension/' },
    '/zh/ai-browser-extension/': { en: '/ai-browser-extension/', zh: '/zh/ai-browser-extension/' },
    '/how-to-use/': { en: '/how-to-use/', zh: '/zh/how-to-use/' },
    '/zh/how-to-use/': { en: '/how-to-use/', zh: '/zh/how-to-use/' },
    '/export-chatgpt-conversation/': { en: '/export-chatgpt-conversation/', zh: '/zh/export-ai-chat/' },
    '/zh/export-ai-chat/': { en: '/export-chatgpt-conversation/', zh: '/zh/export-ai-chat/' },
    '/export-chatgpt-conversation-to-pdf/': { en: '/export-chatgpt-conversation-to-pdf/', zh: '/zh/export-chatgpt-conversation-to-pdf/' },
    '/zh/export-chatgpt-conversation-to-pdf/': { en: '/export-chatgpt-conversation-to-pdf/', zh: '/zh/export-chatgpt-conversation-to-pdf/' },
    '/chatgpt-usage-limit-workaround/': { en: '/chatgpt-usage-limit-workaround/', zh: '/zh/chatgpt-usage-limit-workaround/' },
    '/zh/chatgpt-usage-limit-workaround/': { en: '/chatgpt-usage-limit-workaround/', zh: '/zh/chatgpt-usage-limit-workaround/' },
    '/ask-multiple-ai-at-once/': { en: '/ask-multiple-ai-at-once/', zh: '/zh/ask-multiple-ai-at-once/' },
    '/zh/ask-multiple-ai-at-once/': { en: '/ask-multiple-ai-at-once/', zh: '/zh/ask-multiple-ai-at-once/' },
    '/youtube-video-summarizer/': { en: '/youtube-video-summarizer/', zh: '/zh/video-summary/' },
    '/zh/video-summary/': { en: '/youtube-video-summarizer/', zh: '/zh/video-summary/' },
    '/continue-chat-in-another-ai/': { en: '/continue-chat-in-another-ai/', zh: '/zh/continue-in-another-ai/' },
    '/zh/continue-in-another-ai/': { en: '/continue-chat-in-another-ai/', zh: '/zh/continue-in-another-ai/' },
    '/ai-chat-memory/': { en: '/ai-chat-memory/', zh: '/zh/ai-memory/' },
    '/zh/ai-memory/': { en: '/ai-chat-memory/', zh: '/zh/ai-memory/' },
    // Consolidated English comparison hub (/ai-chat-comparison/) pairs with /zh/compare/.
    '/ai-chat-comparison/': { en: '/ai-chat-comparison/', zh: '/zh/compare/' },
    '/zh/compare/': { en: '/ai-chat-comparison/', zh: '/zh/compare/' },
    '/free-ai-no-login/': { en: '/free-ai-no-login/', zh: '/zh/free-ai-no-login/' },
    '/zh/free-ai-no-login/': { en: '/free-ai-no-login/', zh: '/zh/free-ai-no-login/' },
  };
  // Compare pairs published in both languages declare reciprocal alternates;
  // zh-only pairs (qwen/doubao/glm/kimi groups) stay single-language entries.
  for (const page of comparePages) {
    if (page.canonicalSlug) continue;
    if (!zhComparePages.some((item) => item.slug === page.slug && !item.canonicalSlug)) continue;
    languagePairs[`/compare/${page.slug}/`] = { en: `/compare/${page.slug}/`, zh: `/zh/compare/${page.slug}/` };
    languagePairs[`/zh/compare/${page.slug}/`] = { en: `/compare/${page.slug}/`, zh: `/zh/compare/${page.slug}/` };
  }
  const body = entries.map((entry) => {
    const pair = languagePairs[entry.url];
    const alternates = pair
      ? `
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${pair.en}"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${SITE}${pair.zh}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${pair.en}"/>`
      : '';
    return `  <url>
    <loc>${SITE}${entry.url}</loc>
    <lastmod>${entry.lastmod || CONTENT_UPDATED}</lastmod>${alternates}
  </url>`;
  }).join('\n');
  writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`, 'utf8');
}

const tests = loadTests();
const records = [];
for (const page of comparePages) {
  const record = generateCompare(page, 'compare', 'en');
  if (record) records.push(record);
}
for (const page of zhComparePages) {
  const record = generateCompare(page, 'zh/compare', 'zh');
  if (record) records.push(record);
}
for (const page of bestForPages) records.push(generateDraft(page, 'best-for', resolveModels(page.models), tests));
for (const page of alternativePages) records.push(generateDraft(page, 'alternatives', resolveModels([page.target]), tests));
for (const page of freePages) records.push(generateDraft(page, 'free', resolveModels(page.models), tests));
for (const page of pricingPages) records.push(generateDraft(page, 'pricing', resolveModels(page.models), tests));
for (const page of productPages) records.push(generateProductPage(page));

records.push(
  // /compare/ and /compare-ai-models/ are permanently 301-consolidated into
  // /ai-chat-comparison/, leaving two English comparison targets:
  // /ai-chat-comparison/ (main compare hub) and /side-by-side-ai-comparison/.
  generateHub('zh/compare', '模型对比', zhComparePages.filter((page) => !page.canonicalSlug && hasSharedBenchmarkData(page.models)), 'zh', '大模型对比：最新公开分数、图表与同题验证 | ModelAny', {
    description: 'ChatGPT、Claude、Gemini、DeepSeek、Kimi、豆包、通义千问、GLM 等大模型公开评测对照：共有测试分数、条形图、精确模型版本与抓取时间，附同题实测方法。',
    localeHref: '/ai-chat-comparison/',
    alternateUrl: '/ai-chat-comparison/',
    zhIntro: '每个对比页只使用双方共同出现在同一公开评测类别里的结果，一个意图一个页面，并给出可自行复现的同题实测任务。',
  }),
  generateHub('best-for', 'Best AI by use case', bestForPages, 'en', 'Best AI by Use Case: Guides for Every Task | ModelAny'),
  generateHub('alternatives', 'AI alternatives', alternativePages, 'en', 'AI Alternatives: Switch Tools by Constraint | ModelAny'),
  generateHub('pricing', 'AI pricing guides', pricingPages, 'en', 'AI Pricing Guides: Estimate Cost by Usage | ModelAny'),
);

pruneRemovedCompareDirs();
for (const record of records) writePage(record.path, record.content);
writeRedirectConfig();
writeSitemap(records);
syncChrome();
console.log(`Generated ${records.length} pages; ${records.filter((record) => record.indexable).length} SEO pages are indexable.`);
console.log(`Synced chrome on static pages.`);
