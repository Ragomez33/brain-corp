# Superpower: strict-tdd

This workspace enabled the **strict TDD** superpower.

## Requirements

Declare a `testCommand` for every repository that follows this discipline in `config/system-map.json`:

```json
{
  "id": "example-api",
  "path": "sidecars/example-api",
  "role": "provider",
  "testCommand": "npm test -- --runInBand"
}
```

## Rules

1. Write the failing test first. Run the repository `testCommand` and confirm it fails for the expected reason (red).
2. Implement the minimum change that makes it pass (green).
3. Refactor without changing behavior and re-run the tests.
4. Only then mark the task: `brain implement TICK-XXX --complete TXXX --superpower tdd`.

`--superpower tdd` refuses to mark a task when the test command fails or when `testCommand` is missing.
