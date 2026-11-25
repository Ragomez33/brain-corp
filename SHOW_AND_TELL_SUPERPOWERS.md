# Add opt-in execution superpowers to brain-corp

This is a focused show-and-tell for the **superpowers layer** added to `brain-corp`: enforced TDD in `/implement`, automatic contract gates in `brain pr` / `brain complete`, isolated multi-repo subagents for `/cross-analyze`, and installable power packs. It assumes the base workspace workflow already exists.

## Problem

The orchestration layer could analyze, ticket and specify work, but three execution gaps remained:

1. **`/implement` could mark a task without proving it works.** Checkpoint mode wrote code and asked for confirmation; nothing forced a failing test before implementation or a green run before the task was checked.
2. **Contract regressions could reach a PR or a closed ticket.** `contract-guard` existed as a manual audit, but `brain pr` and `brain complete` did not run it automatically or block on breaking changes.
3. **`/cross-analyze` loaded every sidecar into one context window.** Provider and client files competed for the same context, increasing noise and cost.

The superpowers layer closes those gaps **opt-in**, without changing the behavior of existing commands.

## Tools used

| Tool / feature | Version | Why it is needed |
| --- | --- | --- |
| `strict-tdd` power pack | `1.0.0` | Installs the TDD command/rules and records the preference in `.brain/config.json`. |
| `parallel-cross-analyze` power pack | `1.0.0` | Enables `superpowers.parallelAnalysis` and documents the subagent flow. |
| `brain power add <pack>` | Local command | Installs a pack with `copy-if-absent` semantics and deep-merges its config. |
| `brain power list` | Local command | Lists bundled packs, versions and descriptions. |
| `brain agents:sync` | Local command | Deploys read-only subagents after enabling parallel analysis. |
| `--superpower tdd` | `/implement` flag | Runs the repository `testCommand` before a task can be marked as completed. |
| `testCommand` | `system-map.json` field | Declares how to run tests per repository. |
| Contract gate | `brain pr` / `brain complete` | Runs `contract-guard` against the base branch and blocks high-severity findings. |
| `--base <ref>` | Audit / PR / complete | Selects the diff range (`<base>...HEAD`). |
| `--no-gate` | `brain pr` / `brain complete` | Explicit escape hatch, mirroring `--skip-sanity`. |
| `provider-auditor`, `client-auditor` | Read-only subagents | Isolate provider contract and client consumption analysis. |

## AI Workflow

### 1. Inspect and install optional packs

```bash
brain power list
brain power add strict-tdd
brain power add parallel-cross-analyze
```

`brain power add` copies the pack's `files/` tree into the workspace, **never overwriting** files that already exist, and records the version in `.brain/config.json`:

```json
{
  "superpowers": {
    "tdd": true,
    "parallelAnalysis": true,
    "packs": {
      "strict-tdd": { "version": "1.0.0", "installedAt": "2026-11-25T20:57:20.530Z" },
      "parallel-cross-analyze": { "version": "1.0.0", "installedAt": "2026-11-25T20:57:20.573Z" }
    }
  }
}
```

Unrelated keys are preserved through a deep merge. Use `--overwrite` only when you intentionally want to replace customized files.

### 2. Enforce red-green-refactor in `/implement`

Declare how each repository runs its tests:

```json
{
  "id": "example-api",
  "path": "sidecars/example-api",
  "role": "provider",
  "testCommand": "npm test -- --runInBand"
}
```

`testCommand` accepts a string or an array of commands (joined with `&&`). Then mark a task with the TDD superpower:

```bash
brain implement TICK-001 --complete T002 --superpower tdd
```

The engine runs the resolved `testCommand` inside the sidecar and:

- marks `- [x] T002` only when the command exits `0`;
- refuses to mark the task when it fails, returning the tail of the test output;
- refuses to proceed when `testCommand` is missing, instead of silently skipping the gate.

Without `--superpower tdd`, `/implement` behaves exactly as before.

### 3. Let the contract gate run automatically

`brain pr` and `brain complete` now run `contract-guard` when the target repository participates in a provider/client relationship in `config/system-map.json`. High or critical findings block the operation.

```bash
brain pr TICK-001 --base main
brain complete TICK-001 https://github.com/example-org/example-api/pull/42
```

The base branch is resolved automatically, in this order:

1. explicit `--base <ref>`;
2. `baseBranch` (or `base_branch`, `defaultBranch`, `default_branch`, `base`) in `system-map.json`;
3. `origin/HEAD`;
4. the first existing branch among `main`, `master`, `develop`, `staging`;
5. `main`.

This avoids a hard-coded `main` in repositories that use `master`, `develop` or `staging`. Use the escape hatch when a contract change is intentional:

```bash
brain pr TICK-001 --no-gate
brain complete TICK-001 --no-gate
```

The gate is a no-op when the repository has no relationship, and it is skipped with a warning when `dist/` has not been built. The manual audit now accepts the same base ref:

```bash
brain audit contract-guard --repo example-api --base main
```

### 4. Isolate multi-repo analysis with subagents

After enabling `superpowers.parallelAnalysis`, deploy the read-only subagents:

```bash
brain agents:sync
```

- Claude Code installs them in `.claude/agents/`.
- OpenCode installs them in `.opencode/agent/`.
- Both have `write` and `edit` disabled; they only read, search and inspect Git.

`/cross-analyze` detects the flag and the available subagents, delegates one auditor per sidecar and synthesizes their structured summaries (Sidecar / Evidence / Gaps / Risks) before writing the ticket. If the flag is off or the subagents are unavailable, it falls back to the original sequential analysis.

## Examples

### Example 1 — TDD blocks a task until the test passes

<!-- TODO: Insert video/GIF/image here. Suggested content: write a failing test, run `brain implement ... --superpower tdd`, show the red run, implement, then show the task checked. -->

```bash
brain power add strict-tdd

# Red: the test currently fails, so the task is not marked.
brain implement TICK-001 --complete T002 --superpower tdd
# [sdd] TDD gate failed: "npm test" exited with code 1. ...

# Green: after the implementation passes, the task is marked.
brain implement TICK-001 --complete T002 --superpower tdd
# [sdd] TDD gate passed: npm test
# [sdd] Task T002 marked as completed.
```

Show:

- The test command coming from `system-map.json`.
- The task staying `- [ ]` while the command fails.
- The task becoming `- [x]` only after a green run.
- The same flow without `--superpower tdd` remaining unchanged.

### Example 2 — Contract gate blocks a breaking PR

<!-- TODO: Insert video/GIF/image here. Suggested content: open a branch that removes a schema field, run `brain pr`, show the block, then fix the contract or use `--no-gate`. -->

```bash
git checkout -b feature/remove-user-field
# edit schema.prisma
git commit -am "remove User.id"

brain pr TICK-001 --base main
# [gate] contract-guard blocked with 1 high-severity finding(s) against main:
#   - [high] example-api:sidecars/example-api/schema.prisma: Possible contract breaking change: id Int
# [gate] Resolve the contract change or bypass with --no-gate.
```

Show:

- The diff computed as `main...HEAD`, not `HEAD` alone.
- The relationship check that enables the gate.
- The PR being blocked before `gh pr create`.
- The same gate firing on `brain complete`.
- `--no-gate` as the explicit escape hatch.

### Example 3 — Parallel cross-analysis with read-only subagents

<!-- TODO: Insert video/GIF/image here. Suggested content: run `brain power add parallel-cross-analyze`, `brain agents:sync`, then `/cross-analyze` and show the two isolated subagent summaries. -->

```bash
brain power add parallel-cross-analyze
brain agents:sync

# In the agent:
/cross-analyze Add invoice export to example-web using example-api
```

Show:

- `superpowers.parallelAnalysis: true` in `.brain/config.json`.
- `provider-auditor` and `client-auditor` deployed to the agent folder.
- Each subagent returning a structured summary without polluting the other side's context.
- The orchestrator writing `TICK-XXX` from the synthesized findings.

## Limits

- The contract gate needs a built `dist/`. Without it, the gate is skipped with a warning (`gate.skipNoBuild`) instead of failing the operation.
- The gate only runs when the repository participates in a declared provider/client relationship; standalone repositories are unaffected.
- For `shared` tickets there is no single sidecar base branch; pass `--base` explicitly when the default does not apply.
- `git diff` with a missing base does not throw, so a wrong base can silently yield an empty diff. Prefer an explicit `--base` when in doubt.
- `testCommand` is executed with the shell in the sidecar. Treat `system-map.json` as trusted workspace input.
- `--superpower tdd` enforces the gate; the `strict-tdd` pack installs assets and records the preference but does not silently change `/implement` behavior.
- `brain power add` is copy-if-absent. Re-running it keeps user customizations unless `--overwrite` is passed.
- `parallel-cross-analyze` requires a follow-up `brain agents:sync`; `power add` prints that hint.
- Parallel analysis is implemented for Claude Code and OpenCode only; other agents fall back to sequential analysis.
- Subagent isolation and parallel execution depend on the agent runtime; the CLI describes and provisions them, it does not orchestrate the runtime itself.
- `brain pr` still does not run commit or push; the branch must already exist on the remote.
- All new behavior is opt-in: without packs, flags or `parallelAnalysis`, existing workflows are unchanged.

## References

- [brain-corp on GitHub](https://github.com/Ragomez33/brain-corp)
- [brain-corp on npm](https://www.npmjs.com/package/@rgkoko/brain-corp)
- [Example topology map](https://github.com/Ragomez33/brain-corp/blob/main/config/system-map.example.json)
- [brain-corp README](https://github.com/Ragomez33/brain-corp#readme)
