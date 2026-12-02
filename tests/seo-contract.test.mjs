import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { hasSharedBenchmarkData } from '../seo/data/benchmarks.mjs';
import { alternativePages, bestForPages, comparePages, freePages, KEPT_ALTERNATIVE_SLUGS, KEPT_BEST_FOR_SLUGS, KEPT_PRICING_SLUGS, pricingPages, productPages, zhComparePages } from '../seo/data/pages.mjs';

const root = new URL('../', import.meta.url);

async function projectFile(path) {
  return readFile(new URL(path, root), 'utf8');
}

async function exists(path) {
  try {
    await access(new URL(path, root));
    return true;
  } catch {
    return false;
  }
}

async function datasetsFrom(path) {
  const html = await projectFile(path);
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, `${path} should include JSON-LD`);
  const schema = JSON.parse(match[1]);
  return { datasets: (schema['@graph'] || [schema]).filter((node) => node['@type'] === 'Dataset'), html };
}

test('compare pages without shared public evidence are removed and redirected', async () => {
  const vercel = JSON.parse(await projectFile('vercel.json'));
  const redirect = vercel.redirects.find((item) => item.source === '/compare/llm-benchmark/');
  assert.deepEqual(redirect, {
    source: '/compare/llm-benchmark/',
    destination: '/benchmarks/',
    permanent: true,
  });
  assert.equal(await exists('compare/llm-benchmark/index.html'), false);
  assert.equal(await exists('compare/chatgpt-vs-grok/index.html'), false);
  assert.equal(await exists('zh/compare/chinese-ai-ranking/index.html'), false);
});

test('comparison Dataset schema meets Google description and creator requirements', async () => {
  const pages = [
    ...comparePages.filter((page) => !page.canonicalSlug).map((page) => `compare/${page.slug}/index.html`),
    ...zhComparePages.filter((page) => !page.canonicalSlug).map((page) => `zh/compare/${page.slug}/index.html`),
  ];

  for (const path of pages) {
    const { datasets, html } = await datasetsFrom(path);
    assert.equal(datasets.length, 1, `${path} should have exactly one Dataset node`);
    const [dataset] = datasets;
    const metaDescription = html.match(/<meta name="description" content="([^"]+)">/)?.[1];

    assert.ok(dataset.description.length >= 50, `${path} Dataset description must be at least 50 characters`);
    assert.ok(dataset.description.length <= 5000, `${path} Dataset description must be at most 5000 characters`);
    assert.notEqual(dataset.description, metaDescription, `${path} Dataset description must not reuse the short meta description`);
    assert.equal(dataset.creator?.['@type'], 'Organization', `${path} Dataset creator must be a typed Organization`);
    assert.equal(dataset.creator?.['@id'], 'https://www.modelany.app/#organization');
    assert.equal(dataset.creator?.name, 'ModelAny');
    assert.equal(dataset.creator?.url, 'https://www.modelany.app');
  }
});

test('kept compare pages embed plain-language public benchmark evidence', async () => {
  assert.equal(hasSharedBenchmarkData(['chatgpt', 'claude']), true);
  const html = await projectFile('compare/chatgpt-vs-claude/index.html');
  assert.match(html, /What public benchmarks show/);
  assert.match(html, /Exact model version/);
  assert.match(html, /Open original leaderboard/);
  assert.doesNotMatch(html, /overallScore|combinedScore|Ranked picks|currently leads/i);
  assert.match(html, /data-download-cta/);
  assert.doesNotMatch(html, /github\.com\/kyreemeng\/ModelAny-Releases\/releases\/tag/);
});

test('each benchmark table puts the higher score first', async () => {
  const html = await projectFile('compare/chatgpt-vs-claude/index.html');
  const sweStart = html.indexOf('<h3>SWE-bench Verified');
  assert.ok(sweStart >= 0);
  const tableSlice = html.slice(sweStart, sweStart + 2800);
  const claudeRow = tableSlice.indexOf('<th scope="row">Claude</th>');
  const chatgptRow = tableSlice.indexOf('<th scope="row">ChatGPT</th>');

  assert.ok(claudeRow >= 0);
  assert.ok(chatgptRow >= 0);
  assert.ok(claudeRow < chatgptRow);
});

test('Chinese comparison hub is published with a reciprocal hreflang pair to /ai-chat-comparison/', async () => {
  // /compare/ and /compare-ai-models/ are consolidated via 301 into /ai-chat-comparison/,
  // which now forms the reciprocal hreflang pair with /zh/compare/.
  const [hub, enHub, sitemap] = await Promise.all([
    projectFile('zh/compare/index.html'),
    projectFile('ai-chat-comparison/index.html'),
    projectFile('sitemap.xml'),
  ]);
  const vercel = JSON.parse(await projectFile('vercel.json'));

  assert.equal(vercel.redirects.find((item) => item.source === '/zh/compare/'), undefined);
  assert.match(hub, /<link rel="canonical" href="https:\/\/www\.modelany\.app\/zh\/compare\/">/);
  assert.match(hub, /hreflang="en" href="https:\/\/www\.modelany\.app\/ai-chat-comparison\/"/);
  assert.match(hub, /hreflang="zh-CN" href="https:\/\/www\.modelany\.app\/zh\/compare\/"/);
  assert.match(enHub, /hreflang="zh-CN" href="https:\/\/www\.modelany\.app\/zh\/compare\/"/);
  assert.match(hub, /<meta name="robots" content="index, follow/);
  assert.match(sitemap, /<loc>https:\/\/www\.modelany\.app\/zh\/compare\/<\/loc>/);

  const pair = await projectFile('zh/compare/glm-vs-chatgpt/index.html');
  assert.match(pair, /<li><a href="\/zh\/compare\/">模型对比<\/a><\/li>/, 'pair pages should link up to the zh hub');
});

test('core comparisons and task guides are indexable with selection content', async () => {
  const [comparison, hub, keptGuide, guide, sitemap] = await Promise.all([
    projectFile('compare/chatgpt-vs-deepseek/index.html'),
    projectFile('ai-chat-comparison/index.html'),
    projectFile('best-for/academic-writing/index.html'),
    projectFile('best-for/coding/index.html'),
    projectFile('sitemap.xml'),
  ]);

  assert.doesNotMatch(comparison, /<meta name="robots" content="noindex, follow/);
  assert.doesNotMatch(hub, /<meta name="robots" content="noindex, follow/);
  assert.doesNotMatch(keptGuide, /<meta name="robots" content="noindex, follow/);
  assert.match(keptGuide, /Selection framework/);
  assert.match(keptGuide, /What to evaluate/);
  assert.doesNotMatch(guide, /<meta name="robots" content="noindex, follow/);
  assert.match(guide, /Validate the same task with ModelAny/);
  assert.match(sitemap, /https:\/\/www\.modelany\.app\/ai-chat-comparison\/</);
  assert.doesNotMatch(sitemap, /https:\/\/www\.modelany\.app\/compare\/</);
  assert.doesNotMatch(sitemap, /https:\/\/www\.modelany\.app\/compare-ai-models\/</);
  assert.match(sitemap, /\/compare\/chatgpt-vs-deepseek\//);
  assert.match(sitemap, /\/best-for\/coding\//);
  assert.match(comparison, /public benchmark/i);
});

test('best-for pages outside the kept list are noindexed and excluded from the sitemap', async () => {
  const sitemap = await projectFile('sitemap.xml');
  const withdrawn = await projectFile('best-for/research/index.html');

  assert.match(withdrawn, /<meta name="robots" content="noindex, follow/);
  assert.doesNotMatch(sitemap, /\/best-for\/research\//);
  for (const slug of ['coding', 'code-review', 'academic-writing', 'excel', 'java']) {
    const html = await projectFile(`best-for/${slug}/index.html`);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex, follow/, `${slug} should stay indexable`);
    assert.match(sitemap, new RegExp(`/best-for/${slug}/`), `${slug} should be in the sitemap`);
  }
});

test('the best-for hub links exactly the guides that earn impressions', async () => {
  // Policy since the 2026-10-16 GSC export: keep every guide with at least one
  // impression, noindex only the zero-impression slugs. The earlier five-page
  // cap had withdrawn pages that were already ranking (python, javascript,
  // system-design, writing, emails, hr, students…), which throws away the only
  // asset Google has tested. java is the fourth page on the site by clicks, so
  // it must never be pruned again.
  const hub = await projectFile('best-for/index.html');
  for (const slug of ['coding', 'excel', 'java', 'python', 'javascript', 'system-design', 'writing', 'emails', 'hr', 'students']) {
    assert.match(hub, new RegExp(`href="/best-for/${slug}/"`), `${slug} earns impressions and must stay linked`);
  }
  // Zero-impression slugs stay live for humans but out of the hub and index.
  assert.doesNotMatch(hub, /href="\/best-for\/research\/"/);
  assert.doesNotMatch(hub, /href="\/best-for\/math\/"/);
  assert.doesNotMatch(hub, /href="\/best-for\/sql\/"/);
});

test('best-for guides with impressions stay indexable after the re-expansion', async () => {
  const sitemap = await projectFile('sitemap.xml');
  // Re-opened in the 2026-10-16 revision; each had impressions but was
  // noindexed by the earlier five-page cap.
  for (const slug of ['python', 'javascript', 'system-design', 'writing', 'emails', 'hr', 'students', 'debugging', 'science', 'finance', 'creative-writing', 'marketing', 'sales', 'statistics', 'reasoning', 'customer-support']) {
    const html = await projectFile(`best-for/${slug}/index.html`);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex, follow/, `${slug} should be indexable`);
    assert.match(sitemap, new RegExp(`/best-for/${slug}/`), `${slug} should be back in the sitemap`);
  }
  // Still noindexed: no impressions in the export.
  for (const slug of ['coding-2026', 'sql', 'refactoring', 'leetcode', 'coding-interviews', 'essays', 'blog-posts', 'content-creation', 'translation', 'chinese-to-english', 'math', 'research', 'analysis', 'data-analysis', 'business', 'powerpoint', 'spreadsheets']) {
    const html = await projectFile(`best-for/${slug}/index.html`);
    assert.match(html, /<meta name="robots" content="noindex, follow/, `${slug} has no impressions and should stay noindexed`);
    assert.doesNotMatch(sitemap, new RegExp(`/best-for/${slug}/`), `${slug} should stay out of the sitemap`);
  }
});

test('generated comparison pages avoid unsupported rankings and FAQ rich-result markup', async () => {
  const html = await projectFile('compare/chatgpt-vs-deepseek/index.html');

  assert.doesNotMatch(html, /currently leads|Ranked picks|FAQPage/i);
  assert.match(html, /What public benchmarks show/);
  assert.match(html, /"@type":"WebPage"/);
  assert.match(html, /More evidence-backed model comparisons/);
  assert.match(html, /hreflang="x-default"/);
  assert.doesNotMatch(html, /hreflang="zh-CN" href="https:\/\/www\.modelany\.app\/zh\/benchmarks\//);
});

test('sitemap declares reciprocal language alternates for equivalent pages', async () => {
  const sitemap = await projectFile('sitemap.xml');
  assert.match(sitemap, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
  assert.match(sitemap, /hreflang="zh-CN" href="https:\/\/www\.modelany\.app\/zh\/benchmarks\/"/);
  // Compare pairs now have language-equivalent zh pages: the sitemap entries
  // must cross-link both directions and include x-default on each.
  const comparisonEntry = sitemap.match(/<url>\s*<loc>https:\/\/www\.modelany\.app\/compare\/chatgpt-vs-deepseek\/<\/loc>[\s\S]*?<\/url>/)?.[0] || '';
  assert.match(comparisonEntry, /hreflang="en" href="https:\/\/www\.modelany\.app\/compare\/chatgpt-vs-deepseek\/"/);
  assert.match(comparisonEntry, /hreflang="zh-CN" href="https:\/\/www\.modelany\.app\/zh\/compare\/chatgpt-vs-deepseek\/"/);
  assert.match(comparisonEntry, /hreflang="x-default" href="https:\/\/www\.modelany\.app\/compare\/chatgpt-vs-deepseek\/"/);
  const zhEntry = sitemap.match(/<url>\s*<loc>https:\/\/www\.modelany\.app\/zh\/compare\/chatgpt-vs-deepseek\/<\/loc>[\s\S]*?<\/url>/)?.[0] || '';
  assert.match(zhEntry, /hreflang="en" href="https:\/\/www\.modelany\.app\/compare\/chatgpt-vs-deepseek\/"/);
  assert.match(zhEntry, /hreflang="zh-CN" href="https:\/\/www\.modelany\.app\/zh\/compare\/chatgpt-vs-deepseek\/"/);
  // zh-only pairs (no EN counterpart) must stay single-language entries.
  const zhOnlyEntry = sitemap.match(/<url>\s*<loc>https:\/\/www\.modelany\.app\/zh\/compare\/qwen-vs-chatgpt\/<\/loc>[\s\S]*?<\/url>/)?.[0] || '';
  assert.doesNotMatch(zhOnlyEntry, /hreflang="en"/);
});

test('every sitemap page includes first-party traffic measurement', async () => {
  const sitemap = await projectFile('sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>https:\/\/www\.modelany\.app(.*?)<\/loc>/g)].map((match) => match[1]);

  for (const url of urls) {
    const path = url === '/'
      ? 'index.html'
      : url.endsWith('/')
        ? `${url.slice(1)}index.html`
        : url.slice(1);
    const html = await projectFile(path);
    assert.match(html, /G-CX4BMB7829/, `${url} should include GA4`);
    assert.match(html, /cdn\.vercel-insights\.com\/v1\/script\.js/, `${url} should include Vercel Analytics`);
    assert.match(html, /analytics\.ahrefs\.com\/analytics\.js/, `${url} should include Ahrefs Analytics`);
    assert.match(html, /data-key="kcyItMUoMOGo8l17owwZQg"/, `${url} should carry the Ahrefs data key`);
    assert.match(html, /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-5073138971895700/, `${url} should include the AdSense loader`);
  }
});

test('reverse comparison routes are permanent Vercel redirects', async () => {
  const vercel = JSON.parse(await projectFile('vercel.json'));
  const expected = {
    '/compare/deepseek-vs-chatgpt': '/compare/chatgpt-vs-deepseek/',
    '/compare/claude-vs-chatgpt': '/compare/chatgpt-vs-claude/',
    '/compare/gemini-vs-chatgpt': '/compare/chatgpt-vs-gemini/',
  };

  for (const [source, destination] of Object.entries(expected)) {
    const redirect = vercel.redirects.find((item) => item.source === source);
    assert.deepEqual(redirect, { source, destination, permanent: true });
  }
});

test('index.html permanently redirects to the canonical root URL', async () => {
  const vercel = JSON.parse(await projectFile('vercel.json'));
  const redirect = vercel.redirects.find((item) => item.source === '/index.html');

  assert.deepEqual(redirect, {
    source: '/index.html',
    destination: '/',
    permanent: true,
  });
});

test('editorial review registry only publishes complete, scoped guides', async () => {
  const registry = JSON.parse(await projectFile('seo/data/test-results.json'));
  const expected = [
    'best-for/research',
    'best-for/essays',
    'best-for/data-analysis',
    'best-for/blog-posts',
    'pricing/api-startups',
  ];

  assert.deepEqual(Object.keys(registry).sort(), expected.sort());
  for (const key of expected) {
    const review = registry[key];
    assert.equal(review.status, 'approved');
    assert.equal(review.method, 'editorial-source-review');
    assert.match(review.reviewedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(review.summary.length > 80);
    assert.ok(review.methodology.length > 100);
    assert.ok(review.criteria.length >= 3);
  }
});

test('every editorially approved guide keeps a self-canonical URL; withdrawn ones are noindexed', async () => {
  const sitemap = await projectFile('sitemap.xml');
  const stillPublished = ['pricing/chatgpt-vs-deepseek'];
  const withdrawn = [
    'best-for/research',
    'best-for/essays',
    'best-for/data-analysis',
    'best-for/blog-posts',
    'pricing/api-startups',
  ];

  for (const guide of stillPublished) {
    const url = `https://www.modelany.app/${guide}/`;
    const html = await projectFile(`${guide}/index.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
    assert.match(html, /<meta name="robots" content="index, follow/);
    assert.match(sitemap, new RegExp(`<loc>${url}</loc>\\s*<lastmod>\\d{4}-\\d{2}-\\d{2}</lastmod>`));
  }
  for (const guide of withdrawn) {
    const html = await projectFile(`${guide}/index.html`);
    assert.match(html, /<meta name="robots" content="noindex, follow/, `${guide} should be noindexed`);
    assert.doesNotMatch(sitemap, new RegExp(`/${guide}/`), `${guide} should be out of the sitemap`);
  }
});

test('every registered guide and product page is unique and uses lightweight navigation', async () => {
  const guides = [
    ...bestForPages.map((page) => ({
      path: `best-for/${page.slug}/index.html`,
      url: `/best-for/${page.slug}/`,
      published: KEPT_BEST_FOR_SLUGS.has(page.slug),
    })),
    ...alternativePages.map((page) => ({ path: `alternatives/${page.slug}/index.html`, url: `/alternatives/${page.slug}/`, published: KEPT_ALTERNATIVE_SLUGS.has(page.slug) })),
    ...freePages.map((page) => ({ path: `free/${page.slug}/index.html`, url: `/free/${page.slug}/`, published: true })),
    ...pricingPages.map((page) => ({ path: `pricing/${page.slug}/index.html`, url: `/pricing/${page.slug}/`, published: KEPT_PRICING_SLUGS.has(page.slug) })),
    ...productPages.map((page) => {
      const prefix = page.pathPrefix ? `${page.pathPrefix}/` : '';
      return { path: `${prefix}${page.slug}/index.html`, url: `/${prefix}${page.slug}/`, published: true };
    }),
  ];
  const sitemap = await projectFile('sitemap.xml');
  const titles = new Set();
  const descriptions = new Set();

  for (const guide of guides) {
    const html = await projectFile(guide.path);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title, `${guide.url} should have a title`);
    assert.ok(description, `${guide.url} should have a description`);
    assert.ok(!titles.has(title), `${guide.url} should have a unique title`);
    assert.ok(!descriptions.has(description), `${guide.url} should have a unique description`);
    titles.add(title);
    descriptions.add(description);
    if (guide.published) {
      assert.match(html, /<meta name="robots" content="index, follow/, `${guide.url} should be indexable`);
      assert.match(sitemap, new RegExp(`<loc>https://www\\.modelany\\.app${guide.url}</loc>`));
    } else {
      assert.match(html, /<meta name="robots" content="noindex, follow/, `${guide.url} should be noindexed`);
      assert.doesNotMatch(sitemap, new RegExp(`<loc>https://www\\.modelany\\.app${guide.url}</loc>`));
    }
    assert.match(html, /script\.js/);
    assert.doesNotMatch(html, /src="(?:\.\.\/)*nav\.js"/);
  }
});

test('merged free/alternatives URLs permanently redirect and no longer exist as files', async () => {
  const vercel = JSON.parse(await projectFile('vercel.json'));
  const expected = {
    '/alternatives/chatgpt-free/': '/alternatives/free-chatgpt/',
    '/alternatives/free-chatgpt-2026/': '/alternatives/free-chatgpt/',
    '/free/chatgpt/': '/alternatives/free-chatgpt/',
    // The whole /free/ tree is folded into /alternatives/ and /pricing/ so the
    // two free-access hubs stop competing for the same intent.
    '/free/': '/alternatives/',
    '/free/ai-no-limits/': '/alternatives/free-chatgpt/',
    '/free/best-ai-chatbot/': '/alternatives/best-chatgpt/',
    '/free/best-ai-chatbot-2026/': '/alternatives/best-chatgpt/',
    '/free/best-ai-coding/': '/alternatives/chatgpt-coding/',
    '/free/ai-api/': '/pricing/cheapest-api/',
    '/free/claude/': '/alternatives/claude/',
    '/free/gemini/': '/alternatives/gemini/',
    '/free/deepseek/': '/alternatives/deepseek/',
    '/free/ai-tools-2026/': '/alternatives/',
    // The no-sign-in intent survives as its own top-level page.
    '/free/ai-no-login/': '/free-ai-no-login/',
  };

  for (const [source, destination] of Object.entries(expected)) {
    const redirect = vercel.redirects.find((item) => item.source === source);
    assert.ok(redirect, `${source} should have a redirect`);
    assert.deepEqual(redirect, { source, destination, permanent: true });
    assert.equal(await exists(`${source.slice(1)}index.html`), false, `${source} should not remain a static file`);
  }

  const merged = await projectFile('alternatives/free-chatgpt/index.html');
  assert.match(merged, /official free tier|free alternatives/i);
  // The surviving URL is the promoted no-login page, not the old /free/ hub.
  assert.equal(await exists('free/index.html'), false, '/free/ hub should not remain a static file');
  const promoted = await projectFile('free-ai-no-login/index.html');
  assert.match(promoted, /<meta name="robots" content="index, follow/);
  assert.match(promoted, /no login/i);
});

test('priority Chinese comparisons embed per-pair differences beyond the template', async () => {
  const pairs = ['glm-vs-chatgpt', 'kimi-vs-chatgpt', 'doubao-vs-chatgpt', 'glm-vs-deepseek'];
  for (const slug of pairs) {
    const html = await projectFile(`zh/compare/${slug}/index.html`);
    assert.match(html, /公开评测快照里的差异/, `${slug} should state snapshot-based differences`);
    assert.match(html, /产品与使用条件的差异/, `${slug} should state practical differences`);
    assert.match(html, /建议的同题实测任务/, `${slug} should include a same-prompt test pack`);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex, follow/);
  }
});

test('new keyword-targeted product pages are published and in the sitemap', async () => {
  const sitemap = await projectFile('sitemap.xml');
  for (const slug of ['chatgpt-vs-claude-vs-gemini-same-prompt', 'chatgpt-usage-limit-workaround']) {
    const html = await projectFile(`${slug}/index.html`);
    assert.match(html, /<meta name="robots" content="index, follow/);
    assert.match(sitemap, new RegExp(`/${slug}/`));
  }
  const threeWay = await projectFile('chatgpt-vs-claude-vs-gemini-same-prompt/index.html');
  assert.match(threeWay, /What public benchmarks show/);
});

test('thin alternatives and pricing pages outside the kept list are noindexed', async () => {
  const sitemap = await projectFile('sitemap.xml');
  const withdrawnAlt = await projectFile('alternatives/chatgpt/index.html');
  const withdrawnPricing = await projectFile('pricing/api-startups/index.html');

  assert.match(withdrawnAlt, /<meta name="robots" content="noindex, follow/);
  assert.match(withdrawnPricing, /<meta name="robots" content="noindex, follow/);
  assert.doesNotMatch(sitemap, /\/alternatives\/chatgpt\//);
  assert.doesNotMatch(sitemap, /\/pricing\/api-startups\//);
  for (const slug of ['free-chatgpt', 'chatgpt-no-login', 'chatgpt-coding', 'chatgpt-chinese']) {
    const html = await projectFile(`alternatives/${slug}/index.html`);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex, follow/, `${slug} should stay indexable`);
    assert.match(sitemap, new RegExp(`/alternatives/${slug}/`), `${slug} should be in the sitemap`);
  }
  for (const slug of ['chatgpt-vs-deepseek', 'cheapest-api']) {
    const html = await projectFile(`pricing/${slug}/index.html`);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex, follow/, `${slug} should stay indexable`);
    assert.match(sitemap, new RegExp(`/pricing/${slug}/`), `${slug} should be in the sitemap`);
  }
});

test('the alternatives and pricing hubs only link to kept pages', async () => {
  const [altHub, pricingHub] = await Promise.all([
    projectFile('alternatives/index.html'),
    projectFile('pricing/index.html'),
  ]);
  assert.match(altHub, /href="\/alternatives\/free-chatgpt\/"/);
  assert.doesNotMatch(altHub, /href="\/alternatives\/chatgpt\/"/);
  assert.doesNotMatch(altHub, /href="\/alternatives\/windsurf\/"/);
  assert.match(pricingHub, /href="\/pricing\/chatgpt-vs-deepseek\/"/);
  assert.doesNotMatch(pricingHub, /href="\/pricing\/api-startups\/"/);
});

test('compare cluster consolidates into /ai-chat-comparison/ with 301s, merged tables, and zero redirect chains', async () => {
  assert.equal(await exists('compare/index.html'), false, '/compare/ hub file should be removed');
  assert.equal(await exists('compare-ai-models/index.html'), false, '/compare-ai-models/ file should be removed');
  assert.equal(await exists('side-by-side-ai-comparison/index.html'), true, '/side-by-side-ai-comparison/ must remain untouched');

  const vercel = JSON.parse(await projectFile('vercel.json'));
  const redirectSources = new Set(vercel.redirects.map((r) => r.source));
  for (const src of ['/compare', '/compare/', '/compare-ai-models', '/compare-ai-models/']) {
    const rule = vercel.redirects.find((r) => r.source === src);
    assert.deepEqual(rule, { source: src, destination: '/ai-chat-comparison/', permanent: true });
  }
  for (const rule of vercel.redirects) {
    assert.equal(redirectSources.has(rule.destination), false, `redirect chain detected: ${rule.source} -> ${rule.destination}`);
  }

  const [hub, sideBySide] = await Promise.all([
    projectFile('ai-chat-comparison/index.html'),
    projectFile('side-by-side-ai-comparison/index.html'),
  ]);
  assert.match(hub, /Public-evidence coverage for all 11 launcher models/i, 'merged 11-model coverage matrix');
  assert.match(hub, /cmp-hub-grid/, 'merged pairwise comparison cards');
  assert.match(hub, /Blank 11-model same-prompt worksheet/i, 'merged blank same-prompt worksheet');
  assert.match(hub, /intentionally blank/i);
  assert.match(sideBySide, /<title>Side-by-Side AI Comparison — Free Tool \| ModelAny<\/title>/);
});

test('homepage keeps its title and routes compare & multi-AI CTAs cleanly without retired URLs', async () => {
  const html = await projectFile('index.html');
  assert.match(html, /<title>Ask Any Model: Compare 11 AIs Side by Side \| ModelAny<\/title>/);
  assert.match(html, /href="\/ai-chat-comparison\/">AI chat &amp; model comparison</);
  assert.match(html, /href="\/ask-multiple-ai-at-once\/">Ask multiple AIs at once</);
  assert.doesNotMatch(html, /href="\/compare-ai-models\/"/);
  assert.doesNotMatch(html, /href="\/compare\/"/);
});

test('Doubao vs ChatGPT does not treat 74.6% as an independent ChatGPT score', async () => {
  const html = await projectFile('zh/compare/doubao-vs-chatgpt/index.html');
  assert.match(html, /JoyCode \+ Claude 4 Sonnet \+ GPT-4\.1/);
  assert.match(html, /怎么选：按你的任务落位/);
  assert.doesNotMatch(html, /ChatGPT 系配置的最好记录（74\.6%/);
  const switchMatch = html.match(/data-locale-switch="en"[^>]*href="([^"]+)"/) || html.match(/href="([^"]+)"[^>]*data-locale-switch="en"/);
  assert.ok(switchMatch, 'zh pair should have an English locale switch');
  assert.equal(switchMatch[1], '/ai-chat-comparison/');
});

test('upgraded SEO target pages cover required search intents and Chinese counterparts', async () => {
  const [bypass, pdf, cont, multi, zhBypass, zhPdf, zhMulti, zhNoLogin, glmZh, kimiZh] = await Promise.all([
    projectFile('chatgpt-usage-limit-workaround/index.html'),
    projectFile('export-chatgpt-conversation-to-pdf/index.html'),
    projectFile('continue-chat-in-another-ai/index.html'),
    projectFile('ask-multiple-ai-at-once/index.html'),
    projectFile('zh/chatgpt-usage-limit-workaround/index.html'),
    projectFile('zh/export-chatgpt-conversation-to-pdf/index.html'),
    projectFile('zh/ask-multiple-ai-at-once/index.html'),
    projectFile('zh/free-ai-no-login/index.html'),
    projectFile('zh/compare/glm-vs-chatgpt/index.html'),
    projectFile('zh/compare/kimi-vs-chatgpt/index.html'),
  ]);

  // Step 2: bypass intent in Title, H1, lead + 3 paths with can/cannot do
  assert.match(bypass, /<title>How to Bypass ChatGPT Message Limit \(3 Safe Ways\) \| ModelAny<\/title>/);
  assert.match(bypass, /<h1>How to bypass the ChatGPT message limit \(3 ways that actually work\)<\/h1>/);
  assert.match(bypass, /how to bypass ChatGPT message limit/i);
  assert.match(bypass, /ChatGPT limit bypass/i);
  assert.match(bypass, /bypass ChatGPT limit/i);
  assert.match(bypass, /What it can do:/);
  assert.match(bypass, /What it cannot do:/);

  // Step 3: PDF page keeps stable Title/H1 and restores missing query subheadings
  assert.match(pdf, /<title>Export ChatGPT Conversation to PDF — One Click, Free, No Upload<\/title>/);
  assert.match(pdf, /<h1>Export a ChatGPT conversation to PDF<\/h1>/);
  assert.match(pdf, /ChatGPT to PDF/i);
  assert.match(pdf, /How to print a ChatGPT conversation to PDF/i);
  assert.match(pdf, /download ChatGPT chat as PDF/i);
  assert.match(pdf, /Export ChatGPT conversation to PDF on Android/i);

  // Step 4: continue my conversation with AI + shared Claude chat & another account
  assert.match(cont, /<title>Continue My Conversation with AI — Keep Context Free<\/title>/);
  assert.match(cont, /<h1>Continue my conversation with AI: switch models without starting over<\/h1>/);
  assert.match(cont, /continue a shared Claude chat/i);
  assert.match(cont, /continue a Claude chat in another account/i);

  // Step 5 & 6: Chinese counterparts + ask multiple AI at once
  assert.match(multi, /<title>Ask Multiple AI at Once — 11 Models, One Prompt \| ModelAny<\/title>/);
  assert.match(zhBypass, /hreflang="en" href="https:\/\/www\.modelany\.app\/chatgpt-usage-limit-workaround\/"/);
  assert.match(zhPdf, /hreflang="en" href="https:\/\/www\.modelany\.app\/export-chatgpt-conversation-to-pdf\/"/);
  assert.match(zhMulti, /hreflang="en" href="https:\/\/www\.modelany\.app\/ask-multiple-ai-at-once\/"/);
  assert.match(zhNoLogin, /60 秒无痕窗口验真法/);
  assert.match(glmZh, /LiveBench 7 项共有测试/);
  assert.match(kimiZh, /LiveBench 7 项共有测试/);
});

