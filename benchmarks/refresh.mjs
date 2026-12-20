#!/usr/bin/env node
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SNAPSHOT_SCHEMA_VERSION,
  SOURCES,
  isValidSnapshot,
  resolveProduct,
} from './sources.mjs';
import { renderBenchmarkPages } from './render.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'benchmarks', 'data');
const LATEST_PATH = join(DATA_DIR, 'latest.json');

const HF_DATASET = SOURCES.arena.datasetId || 'lmarena-ai/leaderboard-dataset';
const HF_BASE = 'https://datasets-server.huggingface.co';

function roundScore(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(Number(value) * factor) / factor;
}

async function fetchText(url, { timeoutMs = 25_000, retries = 1 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          accept: 'application/json,text/html,text/csv;q=0.9,*/*;q=0.1',
          'user-agent': 'ModelAnyBenchmarkBot/2.0 (+https://www.modelany.app/benchmarks/)',
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        const error = new Error(`${response.status} ${url}`);
        if ((response.status === 429 || response.status >= 500) && attempt < retries) {
          lastError = error;
          await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
          continue;
        }
        throw error;
      }
      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

function makeRecord(source, modelExactName, score, rank, extras = {}) {
  const organization = extras.organization || null;
  return {
    source,
    sourceUrl: extras.sourceUrl || SOURCES[source].sourceUrl,
    retrievedAt: new Date().toISOString(),
    publishedAt: extras.publishedAt || null,
    benchmarkVersion: extras.benchmarkVersion || null,
    category: extras.category || null,
    metric: extras.metric || SOURCES[source].metric,
    unit: extras.unit || SOURCES[source].unit,
    modelExactName,
    product: resolveProduct(modelExactName, organization),
    organization,
    score: roundScore(score, 1),
    rank: Number(rank),
    sampleSize: Number.isFinite(extras.sampleSize) ? Number(extras.sampleSize) : null,
    confidenceInterval: Number.isFinite(extras.confidenceInterval) ? roundScore(extras.confidenceInterval, 1) : null,
  };
}

async function fetchArenaRows(config, offset, length) {
  const url = `${HF_BASE}/rows?dataset=${encodeURIComponent(HF_DATASET)}&config=${encodeURIComponent(config)}&split=latest&offset=${offset}&length=${length}`;
  const data = JSON.parse(await fetchText(url));
  return Array.isArray(data.rows) ? data.rows.map((item) => item.row) : [];
}

async function fetchArenaFiltered(config, categoryValue, length = 100) {
  const where = `"category"='${categoryValue}'`;
  const url = `${HF_BASE}/filter?dataset=${encodeURIComponent(HF_DATASET)}&config=${encodeURIComponent(config)}&split=latest&where=${encodeURIComponent(where)}&offset=0&length=${length}`;
  const data = JSON.parse(await fetchText(url, { timeoutMs: 35_000 }));
  return Array.isArray(data.rows) ? data.rows.map((item) => item.row) : [];
}

function mapArenaRows(rows, category, benchmarkVersion) {
  const records = [];
  const seen = new Set();
  for (const row of rows) {
    const model = row?.model_name;
    const score = Number(row?.rating);
    const rank = Number(row?.rank);
    if (!model || !Number.isFinite(score) || !Number.isFinite(rank)) continue;
    if (seen.has(model)) continue;
    seen.add(model);
    const lower = Number(row.rating_lower);
    const upper = Number(row.rating_upper);
    const ci = Number.isFinite(lower) && Number.isFinite(upper) ? (upper - lower) / 2 : null;
    records.push(makeRecord('arena', model, score, rank, {
      category,
      publishedAt: row.leaderboard_publish_date || null,
      benchmarkVersion,
      organization: row.organization || null,
      sampleSize: Number.isFinite(Number(row.vote_count)) ? Number(row.vote_count) : null,
      confidenceInterval: ci,
    }));
  }
  return records;
}

async function refreshArena() {
  const jobs = [
    {
      category: 'text',
      version: 'Arena Text (Overall)',
      run: async () => {
        const [page1, page2] = await Promise.all([
          fetchArenaRows('text', 0, 100),
          fetchArenaRows('text', 100, 100),
        ]);
        return [...page1, ...page2].filter((row) => row.category === 'overall');
      },
    },
    {
      category: 'code',
      version: 'Arena Text (Coding)',
      run: async () => fetchArenaFiltered('text', 'coding', 100),
    },
    {
      category: 'webdev',
      version: 'Arena WebDev',
      run: async () => (await fetchArenaRows('webdev', 0, 100)).filter((row) => row.category === 'overall'),
    },
    {
      category: 'search',
      version: 'Arena Search',
      run: async () => (await fetchArenaRows('search', 0, 100)).filter((row) => row.category === 'overall'),
    },
    {
      category: 'vision',
      version: 'Arena Vision',
      run: async () => (await fetchArenaRows('vision', 0, 100)).filter((row) => row.category === 'overall'),
    },
  ];

  const settled = await Promise.allSettled(jobs.map((job) => job.run()));
  const records = [];
  const failures = [];
  const refreshedCategories = new Set();

  settled.forEach((result, index) => {
    const job = jobs[index];
    if (result.status === 'fulfilled') {
      const mapped = mapArenaRows(result.value, job.category, job.version);
      if (mapped.length) {
        records.push(...mapped);
        refreshedCategories.add(job.category);
      } else {
        failures.push(`arena/${job.category}: empty leaderboard rows`);
      }
    } else {
      failures.push(`arena/${job.category}: ${result.reason?.message || String(result.reason)}`);
    }
  });

  return { records, failures, refreshedCategories };
}

function extractJsonScripts(html) {
  return [...html.matchAll(/<script[^>]*(?:type=["']application\/json["']|id=["'][^"']*(?:data|json)[^"']*["'])[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => {
      try { return JSON.parse(match[1]); } catch { return null; }
    })
    .filter(Boolean);
}

async function refreshSwebench() {
  const html = await fetchText(SOURCES.swebench.machineUrl);
  const data = extractJsonScripts(html).find((item) => Array.isArray(item) && item.some((group) => group?.name === 'Verified'));
  const verified = data?.find((group) => group?.name === 'Verified')?.results;
  if (!verified) throw new Error('official leaderboard JSON not found');
  const rows = Array.isArray(verified) ? verified : Object.values(verified).flat();
  const records = rows
    .map((row, index) => {
      const model = row.model || row.model_name || row.name;
      const score = row.resolved ?? row.score ?? row.percent_resolved;
      if (!model || !Number.isFinite(Number(score))) return null;
      return makeRecord('swebench', model, Number(score), Number(row.rank || index + 1), {
        category: 'Verified',
        benchmarkVersion: row['mini-swe-agent_version'] || row.agent_version || 'Verified',
        publishedAt: row.date || null,
        unit: '%',
        metric: 'Resolved',
      });
    })
    .filter(Boolean);
  if (!records.length) throw new Error('no valid SWE-bench rows');
  return records;
}

function parseCsvRows(text) {
  const rows = [];
  for (const rawLine of text.split(/\r?\n/)) {
    if (!rawLine.trim()) continue;
    const cells = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < rawLine.length; i += 1) {
      const char = rawLine[i];
      if (char === '"') {
        if (quoted && rawLine[i + 1] === '"') { cell += '"'; i += 1; } else quoted = !quoted;
      } else if (char === ',' && !quoted) {
        cells.push(cell); cell = '';
      } else cell += char;
    }
    cells.push(cell);
    rows.push(cells);
  }
  return rows;
}

function aggregateLivebenchCsv(tableCsv, categoryJson, { releaseLabel, versionLabel }) {
  const categories = JSON.parse(categoryJson);
  const rows = parseCsvRows(tableCsv);
  if (rows.length < 2) throw new Error('LiveBench CSV has no data rows');
  const header = rows[0].map((name) => name.trim());
  const records = [];

  for (const cells of rows.slice(1)) {
    const model = cells[0]?.trim();
    if (!model) continue;
    const subtaskScores = new Map(header.slice(1).map((name, index) => [name, Number(cells[index + 1])]));
    for (const [category, subtasks] of Object.entries(categories)) {
      if (category.startsWith('_') || !Array.isArray(subtasks)) continue;
      const values = subtasks.map((subtask) => subtaskScores.get(subtask)).filter((value) => Number.isFinite(value));
      if (!values.length) continue;
      const avg = values.reduce((sum, value) => sum + value, 0) / values.length;
      records.push({ model, category, score: avg });
    }
  }
  if (!records.length) throw new Error('no valid LiveBench rows');

  const byCategory = new Map();
  for (const record of records) {
    if (!byCategory.has(record.category)) byCategory.set(record.category, []);
    byCategory.get(record.category).push(record);
  }
  const labelOf = (category) => (category === 'IF' ? 'Instruction Following' : category);
  const ranked = [];
  for (const [category, items] of [...byCategory].sort()) {
    items.sort((a, b) => b.score - a.score || a.model.localeCompare(b.model));
    items.forEach((item, index) => {
      ranked.push(makeRecord('livebench', item.model, item.score, index + 1, {
        category: labelOf(category),
        benchmarkVersion: versionLabel,
        publishedAt: releaseLabel,
        metric: 'Category score',
        unit: 'points',
      }));
    });
  }
  if (!ranked.length) throw new Error('LiveBench category aggregation produced no rows');
  return ranked;
}

/**
 * LiveBench 2.0 is a React SPA: the bundle contains the v2 release IDs
 * (YYYYMMDD) and fetches `data/<release>/table.csv` and
 * `data/<release>/categories.json`. Falls back to v1 (`v1/table_<date>.csv`)
 * if v2 assets cannot be found.
 */
async function refreshLivebench() {
  const base = new URL(SOURCES.livebench.machineUrl);
  const html = await fetchText(SOURCES.livebench.machineUrl);
  const bundlePath = (html.match(/static\/js\/main\.[a-f0-9]+\.js/) || [])[0];
  if (!bundlePath) throw new Error('LiveBench app bundle not found in HTML');
  const bundle = await fetchText(new URL(bundlePath, base).href);

  // Prefer LiveBench 2.0 releases (YYYYMMDD arrays like ["20261014","20261025","20261106"])
  const v2Matches = [...bundle.matchAll(/\["20\d{6}"(?:\s*,\s*"20\d{6}")*\]/g)];
  if (v2Matches.length) {
    const v2Releases = v2Matches
      .flatMap((match) => {
        try { return JSON.parse(match[0]); } catch { return []; }
      })
      .filter((value) => /^20\d{6}$/.test(value))
      .sort();
    const latestV2 = v2Releases.at(-1);
    if (latestV2) {
      const releaseLabel = `${latestV2.slice(0, 4)}-${latestV2.slice(4, 6)}-${latestV2.slice(6, 8)}`;
      const [tableCsv, categoryJson] = await Promise.all([
        fetchText(new URL(`data/${latestV2}/table.csv`, base).href),
        fetchText(new URL(`data/${latestV2}/categories.json`, base).href),
      ]);
      return aggregateLivebenchCsv(tableCsv, categoryJson, {
        releaseLabel,
        versionLabel: `LiveBench 2.0 (${releaseLabel})`,
      });
    }
  }

  // Fallback to LiveBench v1 under /v1/
  const v1Matches = [...bundle.matchAll(/\["20\d{2}-\d{2}-\d{2}"(?:\s*,\s*"20\d{2}-\d{2}-\d{2}")+\]/g)];
  if (!v1Matches.length) throw new Error('LiveBench release list not found in bundle');
  const v1Releases = JSON.parse(v1Matches.map((match) => match[0]).sort((a, b) => b.length - a.length)[0]);
  const release = v1Releases.filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)).sort().at(-1);
  if (!release) throw new Error('LiveBench release list empty');
  const stamped = release.replaceAll('-', '_');
  const [tableCsv, categoryJson] = await Promise.all([
    fetchText(new URL(`v1/table_${stamped}.csv`, base).href),
    fetchText(new URL(`v1/categories_${stamped}.json`, base).href),
  ]);
  return aggregateLivebenchCsv(tableCsv, categoryJson, {
    releaseLabel: release,
    versionLabel: `LiveBench ${release}`,
  });
}

async function loadLastValidSnapshot() {
  try {
    const snapshot = JSON.parse(await readFile(LATEST_PATH, 'utf8'));
    return isValidSnapshot(snapshot) ? snapshot : null;
  } catch {
    return null;
  }
}

async function atomicWrite(path, content) {
  const temporary = `${path}.tmp`;
  await writeFile(temporary, content);
  await rename(temporary, path);
}

function carryForwardRecords(previous, sourceId, excludeCategories = new Set()) {
  if (!previous?.records?.length) return [];
  return previous.records
    .filter((record) => record.source === sourceId && !excludeCategories.has(record.category))
    .map((record) => ({
      ...record,
      product: resolveProduct(record.modelExactName, record.organization) ?? record.product,
    }));
}

async function main() {
  const previous = await loadLastValidSnapshot();
  const [arenaResult, liveResult, sweResult] = await Promise.allSettled([
    refreshArena(),
    refreshLivebench(),
    refreshSwebench(),
  ]);

  const records = [];
  const failures = [];
  const sourceStatus = new Map();

  // 1. Arena (per-category fallback to previous snapshot if any category failed)
  if (arenaResult.status === 'fulfilled') {
    const { records: arenaRecords, failures: arenaFailures, refreshedCategories } = arenaResult.value;
    records.push(...arenaRecords);
    failures.push(...arenaFailures);
    if (arenaFailures.length) {
      records.push(...carryForwardRecords(previous, 'arena', refreshedCategories));
    }
    sourceStatus.set('arena', refreshedCategories.size > 0 ? 'fresh' : 'stale');
  } else {
    failures.push(`arena: ${arenaResult.reason?.message || String(arenaResult.reason)}`);
    records.push(...carryForwardRecords(previous, 'arena'));
    sourceStatus.set('arena', 'stale');
  }

  // 2. LiveBench 2.0 (fallback to previous LiveBench records if failed)
  if (liveResult.status === 'fulfilled' && liveResult.value.length) {
    records.push(...liveResult.value);
    sourceStatus.set('livebench', 'fresh');
  } else {
    const reason = liveResult.status === 'rejected' ? (liveResult.reason?.message || String(liveResult.reason)) : 'empty';
    failures.push(`livebench: ${reason}`);
    records.push(...carryForwardRecords(previous, 'livebench'));
    sourceStatus.set('livebench', 'stale');
  }

  // 3. SWE-bench Verified (fallback to previous SWE-bench records if failed)
  if (sweResult.status === 'fulfilled' && sweResult.value.length) {
    records.push(...sweResult.value);
    sourceStatus.set('swebench', 'fresh');
  } else {
    const reason = sweResult.status === 'rejected' ? (sweResult.reason?.message || String(sweResult.reason)) : 'empty';
    failures.push(`swebench: ${reason}`);
    records.push(...carryForwardRecords(previous, 'swebench'));
    sourceStatus.set('swebench', 'stale');
  }

  const anyFresh = [...sourceStatus.values()].includes('fresh');
  if (!records.length || !anyFresh) {
    if (previous) {
      console.warn(`No sources refreshed. Keeping ${LATEST_PATH}. ${failures.join(' | ')}`);
      return;
    }
    throw new Error(`No benchmark source returned valid data. ${failures.join(' | ')}`);
  }

  // Warn (without blocking publish) when a fresh source shrinks sharply vs the
  // previous snapshot, e.g. an upstream roster trim. Legitimate slimming should
  // still ship, but it must leave a trace in refreshWarnings and the workflow log.
  if (previous?.records?.length) {
    for (const sourceId of ['arena', 'livebench', 'swebench']) {
      if (sourceStatus.get(sourceId) !== 'fresh') continue;
      const before = previous.records.filter((r) => r.source === sourceId).length;
      const after = records.filter((r) => r.source === sourceId).length;
      if (before > 0 && before - after > 20 && after < before * 0.9) {
        const warning = `${sourceId}: record count dropped ${before} -> ${after} (${Math.round((1 - after / before) * 100)}%) vs previous snapshot`;
        failures.push(warning);
        console.warn(warning);
      }
    }
  }

  const now = new Date();
  const snapshot = {
    schemaVersion: SNAPSHOT_SCHEMA_VERSION,
    retrievedAt: now.toISOString(),
    schedule: 'Every Friday 08:00 UTC+8 (00:00 UTC)',
    sources: Object.values(SOURCES).map((source) => {
      const sourceRecords = records.filter((record) => record.source === source.id);
      const publishedDates = sourceRecords.map((record) => record.publishedAt).filter(Boolean).sort();
      return {
        id: source.id,
        name: source.name,
        authority: source.authority,
        sourceUrl: source.sourceUrl,
        disclaimer: source.disclaimer,
        status: sourceStatus.get(source.id) || 'stale',
        recordCount: sourceRecords.length,
        latestPublishedAt: publishedDates.at(-1) || null,
      };
    }),
    records,
    refreshWarnings: failures,
  };
  if (!isValidSnapshot(snapshot)) throw new Error('Refusing to persist invalid snapshot');

  await mkdir(DATA_DIR, { recursive: true });
  const pretty = `${JSON.stringify(snapshot, null, 2)}\n`;
  const date = now.toISOString().slice(0, 10);
  await atomicWrite(join(DATA_DIR, `${date}.json`), pretty);
  await atomicWrite(LATEST_PATH, pretty);
  await renderBenchmarkPages();
  console.log(`Wrote ${records.length} records from ${snapshot.sources.filter((s) => s.status === 'fresh').length}/${snapshot.sources.length} fresh sources.`);
  if (failures.length) console.warn(`Partial refresh: ${failures.join(' | ')}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
