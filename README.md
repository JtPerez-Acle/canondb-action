# canondb check — GitHub Action

Fail your CI when an **API or MCP tool your agent depends on** ships a breaking
schema change. Powered by [canondb](https://canondb.dev) — the canonical truth
layer for the APIs & tools AI agents call.

When an agent hits a changed schema it doesn't error — it silently makes
valid-but-wrong calls. This Action turns that silent failure into a loud red ✗.

## Usage

```yaml
- uses: JtPerez-Acle/canondb-action@v1
  with:
    # comma-separated canondb source ids
    sources: "api:stripe, mcp-tools:deepwiki"
    # min severity that fails the build: breaking_strict | breaking_agent | safe
    fail-on: breaking_strict
    # optional: only count changes after your last green run
    since: "2026-06-01T00:00:00Z"
```

Browse available source ids at https://canondb.dev/sources. Don't see one you
depend on? Request it at https://canondb.dev.

## Inputs
| input | default | description |
|-------|---------|-------------|
| `sources` | — (required) | comma-separated source ids to check |
| `fail-on` | `breaking_strict` | minimum severity that fails the build |
| `since` | (none) | ISO-8601 instant; only count changes after it |
| `base-url` | `https://canondb.dev` | canondb base URL |

No API key required — it uses the free public API.
