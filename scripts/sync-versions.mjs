#!/usr/bin/env node
// 从 Maven Central 拉取 io.github.taybct 各构件版本，合并本地元数据，生成机器可读版本清单。
// 用法：node scripts/sync-versions.mjs [--dry-run] [--check]
import { readFile, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const META_PATH = join(__dirname, "versions.meta.json");
const OUTPUT_PATH = join(ROOT, "src/.vuepress/public/code/taybct/versions.json");
const NOTES_DIR = join(ROOT, "src/code/taybct/3.5.x/release");
const TIMEOUT_MS = 20000;
const CONCURRENCY = 3;
const RETRIES = 2;

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const checkOnly = args.has("--check");

const readJson = async (p) => JSON.parse(await readFile(p, "utf8"));
const exists = async (p) => {
  try { await access(p); return true; } catch { return false; }
};

function parseMetadata(xml) {
  const versions = [...xml.matchAll(/<version>([^<]+)<\/version>/g)].map((m) => m[1].trim());
  const last = xml.match(/<lastUpdated>([^<]+)<\/lastUpdated>/)?.[1]?.trim() ?? "";
  const release = xml.match(/<release>([^<]+)<\/release>/)?.[1]?.trim() ?? "";
  return { versions, release, lastUpdated: last };
}

function isoDate(lastUpdated) {
  if (!/^\d{14}$/.test(lastUpdated)) return null;
  return `${lastUpdated.slice(0, 4)}-${lastUpdated.slice(4, 6)}-${lastUpdated.slice(6, 8)}`;
}

function compareVersion(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return a.localeCompare(b);
}

async function fetchWithRetry(url, options = {}) {
  let lastErr;
  for (let i = 0; i <= RETRIES; i++) {
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
      return res;
    } catch (e) {
      lastErr = e;
      if (i < RETRIES) await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastErr;
}

async function fetchMetadata(base, artifactId) {
  const res = await fetchWithRetry(`${base}/${artifactId}/maven-metadata.xml`);
  return parseMetadata(await res.text());
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (cursor < items.length) {
        const i = cursor++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

async function main() {
  const meta = await readJson(META_PATH);
  const warnings = [];

  const results = await mapLimit(meta.artifacts, CONCURRENCY, async (artifactId) => {
    try {
      return { artifactId, ...(await fetchMetadata(meta.centralBase, artifactId)) };
    } catch (e) {
      warnings.push(`无法获取 ${artifactId}: ${e.message}`);
      return { artifactId, versions: [], release: "", lastUpdated: "", failed: true };
    }
  });

  const byArtifact = Object.fromEntries(results.map((r) => [r.artifactId, r]));
  const bom = byArtifact[meta.bomArtifact];
  if (!bom || bom.versions.length === 0) {
    throw new Error(`BOM ${meta.bomArtifact} 元数据拉取失败，无法确定版本序列`);
  }

  const mainVersions = bom.versions.filter((v) => v.split(".").length === 3).sort(compareVersion);
  const hotfixes = bom.versions.filter((v) => v.split(".").length > 3).sort(compareVersion);
  const latest = bom.release || mainVersions.at(-1) || "";
  const compat = meta.compatibility[meta.lts] ?? {};

  // maven-metadata.xml 的 lastUpdated 是文件级时间，逐版本时间取 BOM 各版本 pom 的 Last-Modified
  const versionDates = await mapLimit(mainVersions, CONCURRENCY, async (v) => {
    const url = `${meta.centralBase}/${meta.bomArtifact}/${v}/${meta.bomArtifact}-${v}.pom`;
    try {
      const res = await fetchWithRetry(url, { method: "HEAD" });
      const lm = res.headers.get("last-modified");
      if (!res.ok || !lm) return null;
      const d = new Date(lm);
      return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
    } catch {
      return null;
    }
  });
  const dates = Object.fromEntries(mainVersions.map((v, i) => [v, versionDates[i]]));
  const missingDates = mainVersions.filter((v) => !dates[v]);
  if (missingDates.length) warnings.push(`无法获取发布时间: ${missingDates.join(", ")}`);

  const versions = [];
  for (const version of mainVersions) {
    const override = meta.versions[version] ?? {};
    const notesFile = join(NOTES_DIR, `${version}.md`);
    const notesExists = await exists(notesFile);
    if (!notesExists) warnings.push(`缺少发版页 ${version}.md，versions.json 仍会列出该版本`);

    const artifacts = {};
    for (const r of results) {
      if (r.versions.includes(version)) artifacts[r.artifactId] = version;
    }

    versions.push({
      version,
      releasedAt: dates[version] ?? null,
      security: override.security ?? false,
      breaking: override.breaking ?? false,
      baseline: {
        jdk: compat.jdk ?? null,
        springBoot: compat.springBoot ?? null,
        springCloud: compat.springCloud ?? null,
        springCloudAlibaba: compat.springCloudAlibaba ?? null,
      },
      eol: { oss: compat.eolOss ?? null, commercial: compat.eolCommercial ?? null },
      artifacts,
      changes: override.changes ?? [],
      upgrade: override.upgrade ?? null,
      releaseNotes: `${meta.site}${meta.releaseNotesBase}${version}.html`,
      releaseNotesExists: notesExists,
    });
  }

  const payload = {
    schema: "taybct-versions/1",
    generatedAt: new Date().toISOString(),
    groupId: meta.groupId,
    site: meta.site,
    latest,
    lts: meta.lts,
    endpoints: {
      versions: `${meta.site}${meta.versionsPath}`,
      releaseNotes: `${meta.site}${meta.releaseNotesBase}`,
      getStarted: `${meta.site}${meta.getStartedPath}`,
      centralMetadata: `${meta.centralBase}/${meta.bomArtifact}/maven-metadata.xml`,
    },
    compatibility: meta.compatibility,
    cve: meta.cve,
    versions,
    hotfixes,
    artifacts: results.map((r) => ({
      artifactId: r.artifactId,
      latest: r.release || r.versions.filter((v) => v.split(".").length === 3).sort(compareVersion).at(-1) || null,
      lastUpdated: isoDate(r.lastUpdated),
      versions: r.versions,
      ...(r.failed ? { failed: true } : {}),
    })),
    warnings,
  };

  const content = `${JSON.stringify(payload, null, 2)}\n`;
  const current = (await exists(OUTPUT_PATH)) ? await readFile(OUTPUT_PATH, "utf8") : "";
  // generatedAt 每次运行都变，比较时剔除，避免 CI 反复提交
  const comparable = (s) => {
    try {
      const o = JSON.parse(s);
      delete o.generatedAt;
      return JSON.stringify(o);
    } catch {
      return s;
    }
  };
  const changed = comparable(current) !== comparable(content);

  if (dryRun) {
    console.log(content);
  } else if (checkOnly) {
    if (changed) {
      console.error("versions.json 与 Maven Central 不一致，请运行 pnpm run versions:sync");
      process.exitCode = 1;
    } else {
      console.log("versions.json 已是最新");
    }
  } else if (changed) {
    await writeFile(OUTPUT_PATH, content, "utf8");
    console.log(`已更新 ${OUTPUT_PATH}`);
  } else {
    console.log("versions.json 无变化");
  }

  for (const w of warnings) console.warn(`[warn] ${w}`);
  console.log(`latest=${latest} versions=${versions.length} artifacts=${results.length} changed=${changed}`);

  const ghOutput = process.env.GITHUB_OUTPUT;
  if (ghOutput) {
    const { appendFile } = await import("node:fs/promises");
    await appendFile(ghOutput, `changed=${changed}\nlatest=${latest}\n`);
  }
}

main().catch((e) => {
  console.error(`[error] ${e.message}`);
  process.exitCode = 1;
});
