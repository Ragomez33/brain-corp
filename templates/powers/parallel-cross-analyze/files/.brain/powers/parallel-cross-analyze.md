# Superpower: parallel-cross-analyze

This workspace enabled **isolated parallel analysis** for `/cross-analyze`.

## Activation

`superpowers.parallelAnalysis` is `true` in `.brain/config.json`. Deploy the read-only subagents:

```bash
brain agents:sync
```

Under Claude Code they are installed in `.claude/agents/`; under OpenCode in `.opencode/agent/`. Both are read-only (`write` and `edit` disabled).

## Usage

`/cross-analyze <topic>` delegates one subagent per sidecar (`provider-auditor` and `client-auditor`) and synthesizes their structured summaries before writing the ticket. If subagents are unavailable or the flag is disabled, the command falls back to the sequential analysis.
