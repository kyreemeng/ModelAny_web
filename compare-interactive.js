(function () {
  var DOT_COLORS = {
    ChatGPT: '#10A37F',
    Claude: '#D97757',
    Gemini: '#4285F4',
    DeepSeek: '#4D6BFE',
    Grok: '#64748B',
    Kimi: '#6366F1',
    Qwen: '#7C3AED',
    Doubao: '#0EA5E9',
    GLM: '#0284C7',
    Yuanbao: '#16A34A',
    Wenxin: '#2563EB'
  };

  var CAT_LABELS = {
    en: {
      text: 'General Chat',
      code: 'Coding',
      webdev: 'WebDev',
      search: 'Search',
      vision: 'Vision',
      Coding: 'Coding',
      Reasoning: 'Reasoning',
      'Long Agentic': 'Long Agentic',
      Research: 'Research',
      'Data Analysis': 'Data Analysis',
      Browser: 'Browser',
      Design: 'Design',
      Verified: 'SWE-bench Verified'
    },
    zh: {
      text: '综合对话',
      code: '代码编程',
      webdev: '前端网页开发',
      search: '联网搜索',
      vision: '多模态视觉',
      Coding: '编程能力',
      Reasoning: '深度推理',
      'Long Agentic': '长程智能体',
      Research: '研究检索',
      'Data Analysis': '数据分析',
      Browser: '浏览器操作',
      Design: '前端设计',
      Verified: '真实修码'
    }
  };

  var SRC_NAMES = {
    arena: 'Arena',
    livebench: 'LiveBench 2.0',
    swebench: 'SWE-bench'
  };

  var CAT_ORDER = [
    'arena::text', 'arena::code', 'arena::webdev', 'arena::search', 'arena::vision',
    'livebench::Coding', 'livebench::Reasoning', 'livebench::Long Agentic',
    'livebench::Research', 'livebench::Data Analysis', 'livebench::Browser', 'livebench::Design',
    'swebench::Verified'
  ];

  function fmt(score, unit) {
    var n = Number(score);
    if (!isFinite(n)) return String(score);
    var s = n.toFixed(1).replace(/\.0$/, '');
    return unit === '%' ? s + '%' : s;
  }

  function initSortableMatrix() {
    var table = document.querySelector('[data-cmp-sort-table]');
    if (!table) return;
    var tbody = table.querySelector('tbody');
    var buttons = Array.prototype.slice.call(table.querySelectorAll('[data-sort-col]'));
    if (!tbody || !buttons.length) return;

    var activeCol = -1;
    var direction = 'desc';

    function sortBy(colIndex) {
      if (activeCol === colIndex) {
        direction = direction === 'desc' ? 'asc' : 'desc';
      } else {
        activeCol = colIndex;
        direction = 'desc';
      }

      buttons.forEach(function (btn) {
        var idx = Number(btn.getAttribute('data-sort-col'));
        var th = btn.closest('th');
        var isCurrent = idx === activeCol;
        if (th) {
          th.classList.toggle('is-sorted', isCurrent);
          th.setAttribute('aria-sort', isCurrent ? (direction === 'desc' ? 'descending' : 'ascending') : 'none');
        }
        var indicator = btn.querySelector('.cmp-sort-arrow');
        if (indicator) {
          indicator.textContent = isCurrent ? (direction === 'desc' ? '↓' : '↑') : '⇅';
        }
      });

      var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
      rows.sort(function (a, b) {
        var aCells = a.querySelectorAll('td');
        var bCells = b.querySelectorAll('td');
        var av = parseFloat(aCells[colIndex] && aCells[colIndex].getAttribute('data-score'));
        var bv = parseFloat(bCells[colIndex] && bCells[colIndex].getAttribute('data-score'));
        var aValid = !isNaN(av);
        var bValid = !isNaN(bv);
        if (!aValid && !bValid) return 0;
        if (!aValid) return 1;
        if (!bValid) return -1;
        return direction === 'desc' ? bv - av : av - bv;
      });
      rows.forEach(function (row) { tbody.appendChild(row); });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        sortBy(Number(btn.getAttribute('data-sort-col')));
      });
    });
  }

  function initLeaderboardTabs() {
    var root = document.querySelector('[data-cmp-lb-root]');
    if (!root) return;
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-lb-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-lb-panel]'));
    if (!tabs.length || !panels.length) return;

    function activate(key, scrollIntoView) {
      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-lb-tab') === key;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      panels.forEach(function (panel) {
        var active = panel.getAttribute('data-lb-panel') === key;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
      if (scrollIntoView) {
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activate(tab.getAttribute('data-lb-tab'), false);
      });
    });

    // Podium snapshot cards jump straight to their leaderboard tab
    var jumpCards = Array.prototype.slice.call(document.querySelectorAll('[data-jump-lb]'));
    jumpCards.forEach(function (card) {
      card.addEventListener('click', function () {
        activate(card.getAttribute('data-jump-lb'), true);
      });
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          activate(card.getAttribute('data-jump-lb'), true);
        }
      });
    });
  }

  function initCopyPrompt() {
    var btns = Array.prototype.slice.call(document.querySelectorAll('[data-copy-prompt]'));
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy-prompt') || '';
        if (!text) return;
        var orig = btn.textContent;
        var doneLabel = btn.getAttribute('data-copied-label') || 'Copied';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            btn.textContent = doneLabel;
            btn.classList.add('is-copied');
            setTimeout(function () {
              btn.textContent = orig;
              btn.classList.remove('is-copied');
            }, 1800);
          });
        }
      });
    });
  }

  function initQuickComparator() {
    var root = document.querySelector('[data-cmp-vs-root]');
    if (!root) return;
    var lang = document.documentElement.lang && document.documentElement.lang.indexOf('zh') === 0 ? 'zh' : 'en';
    var url = root.getAttribute('data-benchmark-url') || '/benchmarks/data/latest.json';
    var selA = root.querySelector('[data-vs-a]');
    var selB = root.querySelector('[data-vs-b]');
    var output = root.querySelector('[data-vs-output]');
    if (!selA || !selB || !output) return;

    var zhNames = {
      ChatGPT: 'ChatGPT',
      Claude: 'Claude',
      Gemini: 'Gemini',
      DeepSeek: 'DeepSeek',
      Grok: 'Grok',
      Kimi: 'Kimi',
      Qwen: '通义千问 (Qwen)',
      Doubao: '豆包 (Doubao)',
      GLM: '智谱 GLM',
      Yuanbao: '腾讯元宝',
      Wenxin: '文小言 (ERNIE)'
    };

    function labelOf(prod) {
      return lang === 'zh' ? (zhNames[prod] || prod) : prod;
    }

    function familyOf(record) {
      return record.product || record.modelExactName || record.organization || '';
    }

    function renderComparison(records) {
      var a = selA.value;
      var b = selB.value;
      if (a === b) {
        output.innerHTML = '<p class="cmp-vs-empty">' +
          (lang === 'zh' ? '请选择两个不同的模型进行对比。' : 'Select two different models to compare.') +
          '</p>';
        return;
      }

      // Group best per family (product brand, org, or exact model) per source::category
      var map = {};
      records.forEach(function (r) {
        if (r.score == null) return;
        var family = familyOf(r);
        if (!family) return;
        var key = r.source + '::' + r.category;
        if (!map[key]) map[key] = { source: r.source, category: r.category, unit: r.unit, sourceUrl: r.sourceUrl, byProd: {} };
        var cur = map[key].byProd[family];
        if (!cur || Number(r.score) > Number(cur.score)) {
          map[key].byProd[family] = r;
        }
      });

      var shared = [];
      CAT_ORDER.forEach(function (key) {
        var g = map[key];
        if (g && g.byProd[a] && g.byProd[b]) {
          shared.push({ key: key, group: g, rowA: g.byProd[a], rowB: g.byProd[b] });
        }
      });

      if (!shared.length) {
        output.innerHTML = '<p class="cmp-vs-empty">' +
          (lang === 'zh' ? '这两个模型在当前公开快照中暂无共有基准项目。' : 'These two models do not share a public benchmark category in the current snapshot.') +
          '</p>';
        return;
      }

      var winsA = 0;
      var winsB = 0;
      shared.forEach(function (item) {
        var sa = Number(item.rowA.score);
        var sb = Number(item.rowB.score);
        if (sa > sb) winsA++;
        else if (sb > sa) winsB++;
      });

      var summaryHtml =
        '<div class="cmp-vs-summary">' +
          '<div class="cmp-vs-stat">' +
            '<span class="cmp-vs-stat-name"><i class="cmp-dot" style="background:' + (DOT_COLORS[a] || '#64748B') + '"></i>' + labelOf(a) + '</span>' +
            '<strong>' + winsA + ' / ' + shared.length + '</strong>' +
            '<em>' + (lang === 'zh' ? '项共有测试分数更高' : 'shared tests with higher score') + '</em>' +
          '</div>' +
          '<div class="cmp-vs-stat is-center">' +
            '<span class="cmp-vs-stat-name">' + (lang === 'zh' ? '共有权威基准' : 'Shared benchmarks') + '</span>' +
            '<strong>' + shared.length + '</strong>' +
            '<em>' + (lang === 'zh' ? '各按原单位对比，不加总' : 'separate metrics, never added') + '</em>' +
          '</div>' +
          '<div class="cmp-vs-stat">' +
            '<span class="cmp-vs-stat-name"><i class="cmp-dot" style="background:' + (DOT_COLORS[b] || '#64748B') + '"></i>' + labelOf(b) + '</span>' +
            '<strong>' + winsB + ' / ' + shared.length + '</strong>' +
            '<em>' + (lang === 'zh' ? '项共有测试分数更高' : 'shared tests with higher score') + '</em>' +
          '</div>' +
        '</div>';

      var cardsHtml = shared.map(function (item) {
        var g = item.group;
        var ra = item.rowA;
        var rb = item.rowB;
        var sa = Number(ra.score);
        var sb = Number(rb.score);
        var maxV = Math.max(sa, sb);
        var minV = Math.min(sa, sb);
        var spread = maxV - minV;
        var pctA = spread > 0 ? (32 + ((sa - minV) / spread) * 68) : 100;
        var pctB = spread > 0 ? (32 + ((sb - minV) / spread) * 68) : 100;
        var catName = (CAT_LABELS[lang] && CAT_LABELS[lang][g.category]) || g.category;
        var srcName = SRC_NAMES[g.source] || g.source;
        var diff = Math.abs(sa - sb);
        var diffStr = g.unit === '%' ? diff.toFixed(1) + ' pp' : diff.toFixed(1) + ' Elo';

        function barItem(prod, row, pct, isWin) {
          return '<div class="cmp-vs-bar-item' + (isWin ? ' is-win' : '') + '">' +
            '<div class="cmp-vs-bar-head">' +
              '<span class="cmp-vs-who"><i class="cmp-dot" style="background:' + (DOT_COLORS[prod] || '#64748B') + '"></i><strong>' + labelOf(prod) + '</strong><em>' + row.modelExactName + '</em></span>' +
              '<span class="cmp-vs-val">' + fmt(row.score, g.unit) + (g.unit === 'Elo' ? ' Elo' : '') + '</span>' +
            '</div>' +
            '<div class="cmp-bar-track"><span class="cmp-bar-fill" style="width:' + pct.toFixed(1) + '%"></span></div>' +
          '</div>';
        }

        return '<article class="cmp-vs-card">' +
          '<div class="cmp-vs-card-head">' +
            '<strong>' + catName + '</strong>' +
            '<span class="cmp-vs-chip">' + srcName + ' · Δ ' + diffStr + '</span>' +
          '</div>' +
          '<div class="cmp-vs-bars">' +
            barItem(a, ra, pctA, sa >= sb) +
            barItem(b, rb, pctB, sb >= sa) +
          '</div>' +
        '</article>';
      }).join('');

      output.innerHTML = summaryHtml + '<div class="cmp-vs-grid">' + cardsHtml + '</div>';
    }

    fetch(url, { cache: 'no-cache' })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then(function (snapshot) {
        var records = Array.isArray(snapshot && snapshot.records) ? snapshot.records : [];
        renderComparison(records);
        selA.addEventListener('change', function () { renderComparison(records); });
        selB.addEventListener('change', function () { renderComparison(records); });
      })
      .catch(function () {
        output.innerHTML = '<p class="cmp-vs-empty">' +
          (lang === 'zh' ? '实时对比数据加载失败，请刷新页面或浏览上方静态榜单。' : 'Unable to load interactive data. Refresh or browse the static leaderboards above.') +
          '</p>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSortableMatrix();
    initLeaderboardTabs();
    initCopyPrompt();
    initQuickComparator();
  });
})();
