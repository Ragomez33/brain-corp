---
description: Publishes backlog tickets as GitHub Issues.
agent: build
---

Synchronize the local backlog with GitHub Issues.

1. Verify that `gh auth status` has an active session.
2. Run the pre-flight sanity check:
   ```bash
   brain sanity --write --json
   ```
3. Publish the tickets:
   ```bash
   brain sync
   ```

For new tickets, prefer `brain ticket:new`, which reserves the id and publishes the issue immediately. `brain sync` only republishes legacy backlog tickets and skips any id already held by another GitHub issue.

Do not use `--skip-sanity` unless the user explicitly requests it.
