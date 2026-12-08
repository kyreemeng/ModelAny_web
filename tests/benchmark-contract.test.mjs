import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { isValidSnapshot, SCENES, SOURCE_SCENE_MAP } from '../benchmarks/sources.mjs';

const root = new URL('../', import.meta.url);
const projectFile = (path) => readFile(new URL(path, root), 'utf8');

test('benchmark snapshot has a valid source-specific schema', async () => {
  const snapshot = JSON.parse(await projectFile('benchmarks/data/latest.json'));

  assert.equal(isValidSnapshot(snapshot), true);
  assert.ok(snapshot.records.length > 0);
  assert.ok(snapshot.sources.some((source) => source.status === 'fresh'));
  assert.ok(snapshot.records.every((record) => record.sourceUrl.startsWith('https://')));
  assert.ok(snapshot.records.every((record) => Number.isFinite(record.score) && record.rank > 0));
});

test('scenario mappings keep benchmark metrics separate', () => {
  assert.deepEqual(Object.keys(SCENES), ['research', 'writing', 'coding', 'learning', 'creative', 'everyday']);
  assert.deepEqual(SOURCE_SCENE_MAP.swebench.coding, ['Verified']);
  assert.deepEqual(SOURCE_SCENE_MAP.arena.everyday, ['text']);
});

test('English and Chinese benchmark pages are paired and explain limits', async () => {
  const [english, chinese, script] = await Promise.all([
    projectFile('benchmarks/index.html'),
    projectFile('zh/benchmarks/index.html'),
    projectFile('benchmarks.js'),
  ]);

  assert.match(english, /hreflang="zh-CN" href="https:\/\/www\.modelany\.app\/zh\/benchmarks\//);
  assert.match(chinese, /hreflang="en" href="https:\/\/www\.modelany\.app\/benchmarks\//);
  assert.match(english, /Scores from different benchmarks cannot be added together/);
  assert.match(chinese, /不同基准的分数不能相加或直接比较/);
  assert.match(english, /data-benchmark-url="\.\/data\/latest\.json"/);
  assert.match(english, /<!-- benchmark-static:start -->[\s\S]+Exact model[\s\S]+<!-- benchmark-static:end -->/);
  assert.match(chinese, /<!-- benchmark-static:start -->[\s\S]+精确模型版本[\s\S]+<!-- benchmark-static:end -->/);
  assert.match(english, /All Models \(Top 25\)/);
  assert.match(chinese, /全部模型 \(Top 25\)/);
  assert.doesNotMatch(english, /11 ModelAny AIs/);
  assert.doesNotMatch(chinese, /11 款主流对话 AI/);
  assert.match(script, /snapshot\.refreshWarnings/);
  assert.doesNotMatch(script, /root\.textContent = copy\.loading/);
  assert.doesNotMatch(script, /overallScore|combinedScore|totalScore/);
  assert.doesNotMatch(script, /scopeLauncher|scope: 'launcher'/);
});

test('scheduled refresh preserves source provenance and runs every Friday 08:00 UTC+8', async () => {
  const [workflow, refresh] = await Promise.all([
    projectFile('.github/workflows/refresh-benchmarks.yml'),
    projectFile('benchmarks/refresh.mjs'),
  ]);

  assert.match(workflow, /cron:\s*'0 0 \* \* 5'/);
  assert.match(workflow, /actions\/checkout@v7/);
  assert.match(workflow, /actions\/setup-node@v7/);
  assert.match(workflow, /node benchmarks\/refresh\.mjs/);
  assert.match(workflow, /node seo\/generate\.mjs/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /ai-chat-comparison/);
  assert.match(workflow, /Skipping missing path/);
  assert.doesNotMatch(workflow, /^\s+free\s*$/m);
  assert.match(refresh, /Keeping \$\{LATEST_PATH\}/);
  assert.match(refresh, /sourceUrl/);
  assert.match(refresh, /isValidSnapshot/);
  assert.match(refresh, /renderBenchmarkPages/);
});

test('snapshot covers all 3 official sources and all 11 launcher models with clean scores', async () => {
  const [snapshotRaw, enCompare, zhCompare, enBench, zhBench] = await Promise.all([
    projectFile('benchmarks/data/latest.json'),
    projectFile('ai-chat-comparison/index.html'),
    projectFile('zh/compare/index.html'),
    projectFile('benchmarks/index.html'),
    projectFile('zh/benchmarks/index.html'),
  ]);
  const snapshot = JSON.parse(snapshotRaw);

  const sourceIds = new Set(snapshot.records.map((r) => r.source));
  assert.deepEqual([...sourceIds].sort(), ['arena', 'livebench', 'swebench']);

  const products = new Set(snapshot.records.map((r) => r.product).filter(Boolean));
  for (const product of ['ChatGPT', 'Claude', 'Gemini', 'DeepSeek', 'Grok', 'Kimi', 'Qwen', 'Doubao', 'GLM', 'Yuanbao', 'Wenxin']) {
    assert.ok(products.has(product), `Expected snapshot to include launcher product ${product}`);
  }

  for (const [name, html] of [
    ['ai-chat-comparison/index.html', enCompare],
    ['zh/compare/index.html', zhCompare],
    ['benchmarks/index.html', enBench],
    ['zh/benchmarks/index.html', zhBench],
  ]) {
    assert.doesNotMatch(html, /\d+\.\d{5,}/, `${name} should not contain unformatted long float scores`);
  }

  for (const html of [enCompare, zhCompare]) {
    assert.match(html, /data-cmp-sort-table/);
    assert.match(html, /data-cmp-lb-root/);
    assert.match(html, /data-cmp-vs-root/);
    assert.match(html, /compare-interactive\.js/);
  }
});
