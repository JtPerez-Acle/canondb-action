// canondb CI gate — zero-dependency. Queries the free canondb API for classified
// changes to the sources your agent depends on, and fails the build when any are
// at or above your severity threshold. Emits GitHub annotations.

const base = (process.env.INPUT_BASE_URL || "https://canondb.dev").replace(/\/+$/, "");
const sources = (process.env.INPUT_SOURCES || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const failOn = (process.env.INPUT_FAIL_ON || "breaking_strict").trim();
const since = (process.env.INPUT_SINCE || "").trim() || null;

const RANK = { safe: 0, breaking_agent: 1, breaking_strict: 2 };
const threshold = RANK[failOn] ?? 2;

if (sources.length === 0) {
  console.log("::error::canondb: no `sources` provided");
  process.exit(1);
}

const failures = [];
for (const src of sources) {
  let res;
  try {
    res = await fetch(`${base}/sources/${encodeURIComponent(src)}/changes?limit=100`);
  } catch (e) {
    console.log(`::warning::canondb: request failed for ${src}: ${e}`);
    continue;
  }
  if (res.status === 404) {
    console.log(`::warning::canondb: unknown source ${src} (not tracked yet — request it at ${base})`);
    continue;
  }
  if (!res.ok) {
    console.log(`::warning::canondb: ${src} returned HTTP ${res.status}`);
    continue;
  }
  const { changes = [] } = await res.json();
  for (const c of changes) {
    if ((RANK[c.severity] ?? 0) < threshold) continue;
    if (since && c.detectedAt <= since) continue;
    failures.push({ src, ...c });
  }
}

if (failures.length > 0) {
  for (const f of failures) {
    console.log(
      `::error::[${f.severity}] ${f.src} — ${f.entityId} (detected ${f.detectedAt})${f.notes ? " — " + f.notes : ""}`,
    );
  }
  console.log(
    `\ncanondb: ${failures.length} change(s) at or above '${failOn}'${since ? ` since ${since}` : ""}. Build failed.`,
  );
  process.exit(1);
}

console.log(
  `canondb: no changes at or above '${failOn}'${since ? ` since ${since}` : ""} across ${sources.length} source(s). ✓`,
);
