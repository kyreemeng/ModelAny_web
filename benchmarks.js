(function () {
  'use strict';

  const root = document.querySelector('[data-benchmark-root]');
  if (!root) return;

  const isZh = document.documentElement.lang === 'zh-CN';
  const lang = isZh ? 'zh' : 'en';

  const LAUNCHER_PRODUCTS = [
    'ChatGPT', 'Claude', 'Gemini', 'DeepSeek', 'Grok',
    'Kimi', 'Qwen', 'Doubao', 'GLM', 'Yuanbao', 'Wenxin',
  ];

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

  const copy = isZh ? {
    unavailable: '暂时无法加载评测数据。请稍后重试，或访问下方原始排行榜。',
    noRecords: '该场景暂未收录可展示的成绩。',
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
    scopeLauncher: '11 款主流对话 AI',
    scopeAll: '全部模型 (Top 25)',
    searchPlaceholder: '搜索模型或版本（如 Claude、GPT-6、Qwen）…',
    noMatches: '没有匹配该关键词的模型。',
    scoreTitle: '全维度打分对比总表',
    scoreNote: '一屏横向对比 11 款主流模型在全部权威测试中的得分与名次，点击任意列标题可按该项实时排序。金/银/铜色标出前三名；圆点表示暂无公开成绩。',
    familyCol: '模型家族',
    winsUnit: '项第一',
    vsTitle: '双模型快速单挑对比',
    vsNote: '任选两个主流模型，立即并排查看它们在所有共有测试中的得分差距与精确版本。',
    vsModelA: '模型 A',
    vsModelB: '模型 B',
    vsShared: '项共有测试',
    vsHigher: '领先',
    vsTie: '打平',
    vsNoShared: '这两个模型在当前场景下暂无共有测试。',
    leadersTitle: '各细分榜单前三名速览',
    leadersNote: '每张卡片展示该官方测试的冠亚季军与分差，点击卡片可快速切换到上方完整排行榜。',
    gapToTop: '与第一名的差距',
    warningLabel: '抓取提示',
  } : {
    unavailable: 'Benchmark data is temporarily unavailable. Try again later or use the source links below.',
    noRecords: 'No displayable results are available for this scenario yet.',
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
    scopeLauncher: '11 ModelAny AIs',
    scopeAll: 'All Models (Top 25)',
    searchPlaceholder: 'Filter by model or version (e.g. Claude, GPT-6, Qwen)…',
    noMatches: 'No models match your filter.',
    scoreTitle: 'All-Model Scorecard Matrix',
    scoreNote: 'Compare all 11 mainstream AI models side by side across every benchmark. Click any column header to sort instantly. Gold, silver, and bronze highlight top-3 finishes; dots mean no public result.',
    familyCol: 'Model family',
    winsUnit: '#1 finishes',
    vsTitle: 'Quick Head-to-Head Model Compare',
    vsNote: 'Pick any two models to inspect every shared benchmark side by side with exact versions and gaps.',
    vsModelA: 'Model A',
    vsModelB: 'Model B',
    vsShared: 'shared tests',
    vsHigher: 'higher',
    vsTie: 'tied',
    vsNoShared: 'No shared tests between these two models in the current scenario.',
    leadersTitle: 'Category Leaders at a Glance',
    leadersNote: 'Top 3 model families in each official benchmark. Click any card to inspect its full leaderboard above.',
    gapToTop: 'gap to #1',
    warningLabel: 'Refresh notes',
  };

  const sceneMap = {
    research: { arena: ['search', 'text'], livebench: ['Research', 'Reasoning', 'Data Analysis'] },
    writing: { arena: ['text'], livebench: ['Research', 'Design'] },
    coding: { arena: ['code', 'webdev'], livebench: ['Coding', 'Long Agentic'], swebench: ['Verified'] },
    learning: { arena: ['text', 'vision'], livebench: ['Reasoning', 'Data Analysis', 'Research'] },
    creative: { arena: ['text', 'vision', 'webdev'], livebench: ['Design'] },
    everyday: { arena: ['text'], livebench: ['Browser', 'Research'] },
  };

  const CATEGORY_ORDER = {
    arena: ['text', 'code', 'webdev', 'search', 'vision'],
    livebench: ['Coding', 'Reasoning', 'Long Agentic', 'Research', 'Data Analysis', 'Browser', 'Design'],
    swebench: ['Verified'],
  };

  const CATEGORY_LABEL = {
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

  const MATRIX_SHORT = {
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

  const displayProduct = (family) => (isZh && PRODUCT_ZH[family] ? PRODUCT_ZH[family] : family);

  const formatDate = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat(isZh ? 'zh-CN' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  };

  const fmtScore = (record) => {
    if (record.unit === '%') return `${record.score.toFixed(1)}%`;
    if (record.unit === 'Elo') return Math.round(record.score).toLocaleString('en-US');
    return record.score.toFixed(1);
  };

  const fmtDelta = (leaderScore, record) => {
    const gap = leaderScore - record.score;
    if (!(gap > 0.05)) return '—';
    const value = record.unit === 'Elo' ? String(Math.round(gap)) : gap.toFixed(1);
    return `−${value}`;
  };

  const barPercent = (score, minScore, maxScore, unit) => {
    if (maxScore <= minScore) return 100;
    if (unit === 'Elo') {
      const floor = Math.max(0, minScore - 35);
      return Math.max(14, Math.min(100, Math.round(((score - floor) / (maxScore - floor)) * 100)));
    }
    return Math.max(8, Math.min(100, Math.round((score / maxScore) * 100)));
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function brandDot(family) {
    const dot = el('span', 'bm-dot');
    dot.style.background = BRAND_TONE[family] || '#64748B';
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  }

  function groupInScene(sourceId, category, scene) {
    if (scene === 'all') return true;
    const allowed = sceneMap[scene]?.[sourceId];
    return Array.isArray(allowed) && allowed.includes(category);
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

  function buildGroups(snapshot, scene) {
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
        if (group?.length && groupInScene(sourceId, category, scene)) {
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

  const state = {
    scene: 'all',
    activeCat: null,
    scope: 'launcher', // 'launcher' | 'all'
    query: '',
    sortCol: 'arena:text',
    modelA: 'Gemini',
    modelB: 'Claude',
  };

  function buildStatusBar(snapshot) {
    const bar = el('div', 'bm-status-bar');
    const top = el('div', 'bm-status-top');
    const freshCount = snapshot.sources.filter((s) => s.status === 'fresh').length;
    const upd = el('p', 'benchmark-updated');
    upd.append(el('strong', null, `${copy.updated}: `));
    upd.append(document.createTextNode(`${formatDate(snapshot.retrievedAt)} · ${freshCount}/${snapshot.sources.length} ${copy.sourcesUnit} · ${snapshot.records.length.toLocaleString('en-US')} ${copy.recordsUnit}`));
    top.append(upd);
    top.append(el('span', 'bm-schedule-badge', copy.schedule));
    bar.append(top);

    const pills = el('div', 'bm-src-pills');
    snapshot.sources.forEach((source) => {
      const isFresh = source.status === 'fresh';
      const a = document.createElement('a');
      a.className = `bm-src-pill ${isFresh ? 'is-fresh' : 'is-stale'}`;
      a.href = source.sourceUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const dot = el('i', 'bm-src-dot');
      dot.setAttribute('aria-hidden', 'true');
      a.append(dot);
      a.append(el('strong', null, source.name));
      const pub = source.latestPublishedAt ? ` · ${source.latestPublishedAt}` : '';
      a.append(el('span', null, `${isFresh ? copy.fresh : copy.stale}${pub}`));
      pills.append(a);
    });
    bar.append(pills);
    return bar;
  }

  function renderApp(snapshot) {
    root.replaceChildren();
    root.append(buildStatusBar(snapshot));

    const groups = buildGroups(snapshot, state.scene);
    if (!groups.length) {
      root.append(el('p', 'benchmark-empty', copy.noRecords));
      return;
    }

    const sourceById = new Map(snapshot.sources.map((item) => [item.id, item]));
    if (!state.activeCat || !groups.some((g) => g.id === state.activeCat)) {
      state.activeCat = groups[0].id;
    }
    if (!groups.some((g) => g.id === state.sortCol)) {
      state.sortCol = groups[0].id;
    }

    const activeGroup = groups.find((g) => g.id === state.activeCat) || groups[0];
    const activeSource = sourceById.get(activeGroup.sourceId);

    // 1. Interactive Ranked Leaderboard
    const boardSec = el('section', 'bm-board-sec');
    boardSec.id = 'leaderboard';
    boardSec.setAttribute('aria-labelledby', 'bm-board-title');

    const head = el('div', 'bm-sec-head');
    const headLeft = el('div');
    const boardH2 = el('h2', null, copy.boardTitle);
    boardH2.id = 'bm-board-title';
    headLeft.append(boardH2, el('p', 'bm-strip-note', copy.boardSub));
    head.append(headLeft);
    const srcA = document.createElement('a');
    srcA.className = 'bm-source-link';
    srcA.href = activeSource?.sourceUrl || '#';
    srcA.target = '_blank';
    srcA.rel = 'noopener noreferrer';
    srcA.textContent = `${copy.openSource} ↗`;
    head.append(srcA);
    boardSec.append(head);

    // Category pill bar
    const catBar = el('div', 'bm-cat-bar');
    catBar.setAttribute('role', 'tablist');
    groups.forEach((group) => {
      const src = sourceById.get(group.sourceId);
      const short = MATRIX_SHORT[group.sourceId]?.[group.category]?.[lang] || group.category;
      const isAct = group.id === activeGroup.id;
      const btn = el('button', `bm-cat-pill${isAct ? ' is-active' : ''}`);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      btn.append(el('span', 'bm-cat-src', src?.name || group.sourceId));
      btn.append(el('span', null, short));
      btn.addEventListener('click', () => {
        state.activeCat = group.id;
        renderApp(snapshot);
      });
      catBar.append(btn);
    });
    boardSec.append(catBar);

    // Controls bar: Scope toggle + Search
    const controls = el('div', 'bm-controls');
    const scopeGroup = el('div', 'bm-scope-group');
    [
      ['launcher', copy.scopeLauncher],
      ['all', copy.scopeAll],
    ].forEach(([mode, label]) => {
      const btn = el('button', `bm-scope-btn${state.scope === mode ? ' is-active' : ''}`, label);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', state.scope === mode ? 'true' : 'false');
      btn.addEventListener('click', () => {
        state.scope = mode;
        renderApp(snapshot);
      });
      scopeGroup.append(btn);
    });
    controls.append(scopeGroup);

    const searchWrap = el('div', 'bm-search-wrap');
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'bm-search-input';
    searchInput.placeholder = copy.searchPlaceholder;
    searchInput.value = state.query;
    searchInput.setAttribute('aria-label', copy.searchPlaceholder);
    searchInput.addEventListener('input', (event) => {
      state.query = event.target.value;
      updateLeaderboardBody();
    });
    searchWrap.append(searchInput);
    controls.append(searchWrap);
    boardSec.append(controls);

    // Leaderboard card
    const card = el('div', 'bm-board-card');
    const boardMeta = el('div', 'bm-board-meta');
    const metaLeft = el('div');
    const activeCatLabel = CATEGORY_LABEL[activeGroup.sourceId]?.[activeGroup.category]?.[lang] || activeGroup.category;
    metaLeft.append(el('h3', null, `${activeSource?.name || activeGroup.sourceId} · ${activeCatLabel}`));
    metaLeft.append(el('p', null, activeSource?.disclaimer?.[lang] || ''));
    boardMeta.append(metaLeft);
    boardMeta.append(el('span', 'bm-chip', activeGroup.group[0]?.unit || ''));
    card.append(boardMeta);

    const tableWrap = el('div', 'bm-matrix-wrap');
    const table = el('table', 'bm-lb-table');
    const thead = el('thead');
    const trHead = el('tr');
    [copy.rankCol, copy.modelCol, copy.scoreCol, copy.gapCol, copy.votesCol].forEach((colText) => {
      const th = el('th', null, colText);
      th.scope = 'col';
      trHead.append(th);
    });
    thead.append(trHead);
    table.append(thead);
    const tbody = el('tbody');
    table.append(tbody);
    tableWrap.append(table);
    card.append(tableWrap);
    boardSec.append(card);

    function updateLeaderboardBody() {
      tbody.replaceChildren();
      const baseRows = state.scope === 'launcher'
        ? activeGroup.launcherProducts
        : activeGroup.group.slice(0, 25).map((record) => ({
            family: record.product || record.organization || record.modelExactName,
            record,
          }));
      const q = state.query.trim().toLowerCase();
      const filtered = q
        ? baseRows.filter(({ family, record }) =>
            family.toLowerCase().includes(q)
            || displayProduct(family).toLowerCase().includes(q)
            || record.modelExactName.toLowerCase().includes(q)
            || String(record.organization || '').toLowerCase().includes(q))
        : baseRows;

      if (!filtered.length) {
        const emptyTr = el('tr');
        const emptyTd = el('td', 'bm-lb-empty', copy.noMatches);
        emptyTd.colSpan = 5;
        emptyTr.append(emptyTd);
        tbody.append(emptyTr);
        return;
      }

      const maxScore = Math.max(...baseRows.map((item) => item.record.score));
      const minScore = Math.min(...baseRows.map((item) => item.record.score));

      filtered.forEach(({ family, record }, idx) => {
        const rank = state.scope === 'all' && !q ? record.rank : idx + 1;
        const pct = barPercent(record.score, minScore, maxScore, record.unit);
        const delta = fmtDelta(maxScore, record);
        const tr = el('tr', `bm-lb-row${rank <= 3 ? ` is-top-${rank}` : ''}`);

        const tdRank = el('td', 'bm-lb-rank');
        tdRank.append(el('span', `bm-medal${rank <= 3 ? ` is-${rank}` : ' is-plain'}`, String(rank)));
        tr.append(tdRank);

        const tdModel = el('td', 'bm-lb-model');
        const titleLine = el('div', 'bm-lb-title');
        titleLine.append(brandDot(family));
        titleLine.append(el('strong', null, state.scope === 'launcher' ? displayProduct(family) : (record.product ? displayProduct(record.product) : family)));
        if (record.rank !== rank) {
          const gr = el('span', 'bm-global-rank', `#${record.rank}`);
          gr.title = isZh ? '官方总榜排名' : 'Official global rank';
          titleLine.append(gr);
        }
        tdModel.append(titleLine);
        tdModel.append(el('div', 'bm-lb-exact', record.modelExactName));
        tr.append(tdModel);

        const tdBar = el('td', 'bm-lb-bar-cell');
        const scoreLine = el('div', 'bm-lb-score-line');
        scoreLine.append(el('strong', 'bm-lb-score', fmtScore(record)));
        scoreLine.append(el('span', 'bm-lb-unit', record.unit));
        const barTrack = el('div', 'bm-bar');
        barTrack.setAttribute('aria-hidden', 'true');
        const barFill = document.createElement('i');
        barFill.style.width = `${pct}%`;
        barTrack.append(barFill);
        tdBar.append(scoreLine, barTrack);
        tr.append(tdBar);

        tr.append(el('td', 'bm-lb-delta', delta));

        const metaBits = [];
        if (record.confidenceInterval) metaBits.push(`±${record.confidenceInterval}`);
        if (record.sampleSize) metaBits.push(`${Number(record.sampleSize).toLocaleString('en-US')} ${copy.votes}`);
        if (!metaBits.length && record.publishedAt) metaBits.push(record.publishedAt);
        tr.append(el('td', 'bm-lb-meta', metaBits.join(' · ') || '—'));

        tbody.append(tr);
      });
    }

    updateLeaderboardBody();
    root.append(boardSec);

    // 2. Sortable All-Model Scorecard Matrix
    const scoreSec = el('section', 'bm-score-sec');
    scoreSec.id = 'scorecard';
    scoreSec.setAttribute('aria-labelledby', 'bm-score-title');
    const scoreH2 = el('h2', null, copy.scoreTitle);
    scoreH2.id = 'bm-score-title';
    scoreSec.append(scoreH2, el('p', 'bm-strip-note', copy.scoreNote));

    const tests = groups.map(({ id, sourceId, category, products }) => {
      const src = sourceById.get(sourceId);
      const rankedLauncher = products.filter(({ family }) => LAUNCHER_PRODUCTS.includes(family));
      const top3 = rankedLauncher.slice(0, 3).map(({ record }) => record.score);
      return {
        id,
        sourceId,
        sourceName: src?.name || sourceId,
        short: MATRIX_SHORT[sourceId]?.[category]?.[lang] || category,
        full: `${src?.name || sourceId} · ${CATEGORY_LABEL[sourceId]?.[category]?.[lang] || category}`,
        unit: products[0]?.record.unit || '',
        best: top3[0] ?? 0,
        second: top3[1] ?? -Infinity,
        third: top3[2] ?? -Infinity,
        scores: new Map(products.map(({ family, record }) => [family, record])),
      };
    });

    const sortTest = tests.find((t) => t.id === state.sortCol) || tests[0];
    const matrixRows = LAUNCHER_PRODUCTS.map((family) => {
      const sortScore = sortTest?.scores.get(family)?.score ?? -1;
      const wins = tests.filter((t) => {
        const rec = t.scores.get(family);
        return rec && rec.score === t.best;
      }).length;
      const present = tests.filter((t) => t.scores.has(family)).length;
      return { family, sortScore, wins, present };
    }).sort((a, b) => b.sortScore - a.sortScore || b.wins - a.wins || b.present - a.present);

    const mxWrap = el('div', 'bm-matrix-wrap');
    mxWrap.setAttribute('role', 'region');
    mxWrap.setAttribute('aria-label', copy.scoreTitle);
    mxWrap.tabIndex = 0;

    const mxTable = el('table', 'bm-matrix bm-score-table');
    const mxThead = el('thead');
    const mxHeadRow = el('tr');
    const famTh = el('th', null, copy.familyCol);
    famTh.scope = 'col';
    mxHeadRow.append(famTh);

    tests.forEach((test) => {
      const isSorted = test.id === sortTest?.id;
      const th = el('th', `bm-sort-th${isSorted ? ' is-sorted' : ''}`);
      th.scope = 'col';
      th.title = test.full;
      const btn = el('button', 'bm-sort-btn');
      btn.type = 'button';
      btn.append(el('span', 'bm-th-src', test.sourceName));
      btn.append(document.createTextNode(`${test.short}${isSorted ? ' ↓' : ''}`));
      if (test.unit) btn.append(el('span', 'bm-score-unit', test.unit));
      btn.addEventListener('click', () => {
        state.sortCol = test.id;
        renderApp(snapshot);
      });
      th.append(btn);
      mxHeadRow.append(th);
    });
    mxThead.append(mxHeadRow);
    mxTable.append(mxThead);

    const mxTbody = el('tbody');
    matrixRows.forEach(({ family, wins, present }) => {
      const tr = el('tr');
      const th = el('th', 'bm-score-family');
      th.scope = 'row';
      const famHead = el('div', 'bm-fam-head');
      famHead.append(brandDot(family), el('strong', null, displayProduct(family)));
      const famSub = el('div', 'bm-fam-sub');
      famSub.append(el('span', 'bm-score-count', `${present}/${tests.length}`));
      if (wins) famSub.append(el('span', 'bm-score-wins', `${wins} ${copy.winsUnit}`));
      th.append(famHead, famSub);
      tr.append(th);

      tests.forEach((test) => {
        const record = test.scores.get(family);
        if (!record) {
          const td = el('td', 'bm-score-empty', '·');
          td.setAttribute('aria-label', '-');
          tr.append(td);
          return;
        }
        let tier = '';
        if (record.score === test.best) tier = ' is-best is-tier-1';
        else if (record.score >= test.second) tier = ' is-tier-2';
        else if (record.score >= test.third) tier = ' is-tier-3';
        const td = el('td', `bm-score-cell${tier}`);
        td.title = record.modelExactName;
        td.append(el('span', null, fmtScore(record)), el('em', null, `#${record.rank}`));
        tr.append(td);
      });
      mxTbody.append(tr);
    });
    mxTable.append(mxTbody);
    mxWrap.append(mxTable);
    scoreSec.append(mxWrap);
    root.append(scoreSec);

    // 3. Quick Head-to-Head 2-Model Comparator
    const vsSec = el('section', 'bm-vs-sec');
    vsSec.setAttribute('aria-labelledby', 'bm-vs-title');
    const vsH2 = el('h2', null, copy.vsTitle);
    vsH2.id = 'bm-vs-title';
    vsSec.append(vsH2, el('p', 'bm-strip-note', copy.vsNote));

    const vsPicker = el('div', 'bm-vs-picker');
    const makeSelect = (labelText, current, onChange) => {
      const wrap = el('label', 'bm-vs-select-wrap');
      wrap.append(el('span', null, labelText));
      const sel = document.createElement('select');
      sel.className = 'bm-vs-select';
      LAUNCHER_PRODUCTS.forEach((prod) => {
        const opt = document.createElement('option');
        opt.value = prod;
        opt.textContent = displayProduct(prod);
        if (prod === current) opt.selected = true;
        sel.append(opt);
      });
      sel.addEventListener('change', (e) => onChange(e.target.value));
      wrap.append(sel);
      return wrap;
    };
    vsPicker.append(
      makeSelect(copy.vsModelA, state.modelA, (v) => { state.modelA = v; renderApp(snapshot); }),
      el('span', 'bm-vs-badge', 'VS'),
      makeSelect(copy.vsModelB, state.modelB, (v) => { state.modelB = v; renderApp(snapshot); }),
    );
    vsSec.append(vsPicker);

    const sharedTests = tests.filter((t) => t.scores.has(state.modelA) && t.scores.has(state.modelB));
    if (!sharedTests.length || state.modelA === state.modelB) {
      vsSec.append(el('p', 'bm-strip-note', copy.vsNoShared));
    } else {
      let winsA = 0;
      let winsB = 0;
      sharedTests.forEach((t) => {
        const a = t.scores.get(state.modelA).score;
        const b = t.scores.get(state.modelB).score;
        if (a > b) winsA += 1;
        else if (b > a) winsB += 1;
      });
      const summary = el('div', 'bm-vs-summary');
      const cardA = el('div', 'bm-vs-stat');
      cardA.append(el('span', 'bm-vs-name', displayProduct(state.modelA)), el('strong', null, `${winsA}/${sharedTests.length}`), el('em', null, copy.vsHigher));
      const cardMid = el('div', 'bm-vs-stat is-muted');
      cardMid.append(el('span', 'bm-vs-name', `${sharedTests.length} ${copy.vsShared}`), el('strong', null, '⇄'), el('em', null, isZh ? '按各项独立计分' : 'separate scales'));
      const cardB = el('div', 'bm-vs-stat');
      cardB.append(el('span', 'bm-vs-name', displayProduct(state.modelB)), el('strong', null, `${winsB}/${sharedTests.length}`), el('em', null, copy.vsHigher));
      summary.append(cardA, cardMid, cardB);
      vsSec.append(summary);

      const vsList = el('div', 'bm-vs-list');
      sharedTests.forEach((t) => {
        const recA = t.scores.get(state.modelA);
        const recB = t.scores.get(state.modelB);
        const top = Math.max(recA.score, recB.score);
        const low = Math.min(recA.score, recB.score);
        const row = el('div', 'bm-vs-row');
        const rowHead = el('div', 'bm-vs-row-head');
        rowHead.append(el('strong', null, t.full), el('span', 'bm-chip', t.unit));
        row.append(rowHead);

        const bars = el('div', 'bm-vs-bars');
        [
          [state.modelA, recA, recA.score > recB.score],
          [state.modelB, recB, recB.score > recA.score],
        ].forEach(([name, rec, isWinner]) => {
          const item = el('div', `bm-vs-item${isWinner ? ' is-win' : ''}`);
          const line = el('div', 'bm-vs-item-line');
          const left = el('span', 'bm-vs-item-who');
          left.append(brandDot(name), el('strong', null, displayProduct(name)), el('em', null, rec.modelExactName));
          line.append(left, el('strong', 'bm-vs-item-val', fmtScore(rec)));
          const track = el('div', 'bm-bar');
          const fill = document.createElement('i');
          fill.style.width = `${barPercent(rec.score, low, top, rec.unit)}%`;
          track.append(fill);
          item.append(line, track);
          bars.append(item);
        });
        row.append(bars);
        vsList.append(row);
      });
      vsSec.append(vsList);
    }
    root.append(vsSec);

    // 4. Category Leaders Podium Grid
    const leadersSec = el('section', 'bm-leaders');
    leadersSec.setAttribute('aria-labelledby', 'bm-leaders-title');
    const leadersH2 = el('h2', null, copy.leadersTitle);
    leadersH2.id = 'bm-leaders-title';
    leadersSec.append(leadersH2, el('p', 'bm-strip-note', copy.leadersNote));

    const grid = el('div', 'bm-grid');
    groups.forEach((group) => {
      const src = sourceById.get(group.sourceId);
      const list = group.launcherProducts.length >= 3 ? group.launcherProducts : group.products;
      const [first, ...rest] = list;
      const label = CATEGORY_LABEL[group.sourceId]?.[group.category]?.[lang] || group.category;
      const cardEl = el('article', 'bm-card is-clickable');
      cardEl.tabIndex = 0;
      cardEl.setAttribute('role', 'button');
      const jump = () => {
        state.activeCat = group.id;
        renderApp(snapshot);
        document.getElementById('leaderboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      cardEl.addEventListener('click', jump);
      cardEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); }
      });

      const cHead = el('header', 'bm-card-head');
      cHead.append(el('p', 'bm-card-src', src?.name || group.sourceId));
      cHead.append(el('h3', null, label));
      cHead.append(el('span', 'bm-chip', first.record.unit));
      cardEl.append(cHead);

      const champ = el('div', 'bm-champ');
      const m1 = el('span', 'bm-medal is-1', '1');
      m1.setAttribute('aria-label', 'rank 1');
      const who1 = el('span', 'bm-who');
      who1.append(el('strong', null, displayProduct(first.family)), el('em', null, first.record.modelExactName));
      champ.append(m1, who1, el('span', 'bm-champ-score', fmtScore(first.record)));
      cardEl.append(champ);

      const runners = el('ol', 'bm-runners');
      rest.slice(0, 2).forEach(({ family, record }, idx) => {
        const rank = idx + 2;
        const li = el('li', 'bm-runner');
        const medal = el('span', `bm-medal is-${rank}`, String(rank));
        medal.setAttribute('aria-label', `rank ${rank}`);
        const who = el('span', 'bm-who');
        who.append(el('strong', null, displayProduct(family)), el('em', null, record.modelExactName));
        const dChip = el('span', 'bm-delta', fmtDelta(first.record.score, record));
        dChip.title = copy.gapToTop;
        li.append(medal, who, dChip, el('span', 'bm-val', fmtScore(record)));
        runners.append(li);
      });
      cardEl.append(runners);
      grid.append(cardEl);
    });
    leadersSec.append(grid);
    root.append(leadersSec);

    if (snapshot.refreshWarnings?.length) {
      root.append(el('p', 'benchmark-warning', `${copy.warningLabel}: ${snapshot.refreshWarnings.join(' | ')}`));
    }
  }

  function setActiveTab(scene) {
    document.querySelectorAll('[data-benchmark-scene] [data-scene]').forEach((tab) => {
      const active = tab.dataset.scene === scene;
      tab.setAttribute('aria-pressed', active ? 'true' : 'false');
      tab.classList.toggle('is-active', active);
    });
  }

  async function init() {
    root.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(root.dataset.benchmarkUrl, { cache: 'no-cache' });
      if (!response.ok) throw new Error(String(response.status));
      const snapshot = await response.json();
      const tabs = document.querySelectorAll('[data-benchmark-scene] [data-scene]');
      const initialScene = window.location.hash.slice(1);
      const update = (scene) => {
        state.scene = scene;
        state.activeCat = null;
        try {
          if (scene !== 'all') history.replaceState(null, '', `#${scene}`);
          else history.replaceState(null, '', window.location.pathname);
        } catch { /* ignore in sandboxed contexts */ }
        setActiveTab(scene);
        renderApp(snapshot);
      };
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => update(tab.dataset.scene));
      });
      update(Object.prototype.hasOwnProperty.call(sceneMap, initialScene) ? initialScene : 'all');
    } catch {
      const status = el('p', 'benchmark-warning', copy.unavailable);
      root.append(status);
      root.classList.add('benchmark-error');
    } finally {
      root.removeAttribute('aria-busy');
    }
  }

  init();
}());
