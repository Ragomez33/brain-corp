const { DEFAULT_LANGUAGE, resolveLanguage } = require('./config')

const MESSAGES = {
  en: {
    'language.prompt': 'Select your preferred language / Selecciona tu idioma',
    'language.en': 'English (Recommended for technical consistency & AI parsing)',
    'language.es': 'Español',
    'language.saved': 'Language set to {lang}.',
    'language.invalid': 'Invalid language. Use "en" or "es".',

    'bin.title': 'brain-corp v{version}',
    'bin.usage': 'Usage:\n  brain [command] [options]\n\nCommands:',
    'bin.options': 'Options:\n  -h, --help       Show this help.\n  -v, --version    Show the version.\n\nWithout a command, brain runs "init".',
    'bin.unknown': 'Unknown command: {name}',

    'bin.cmd.init': 'Onboarding, session and agent launch.',
    'bin.cmd.start': 'Alias of init.',
    'bin.cmd.setup': 'Register sidecars and ecosystem topology.',
    'bin.cmd.agentsSync': 'Redeploy agent assets and commands.',
    'bin.cmd.reset': 'Clear the active feature state of a repository.',
    'bin.cmd.pr': 'Create a pull request from a ticket using the bundled template.',
    'bin.cmd.audit': 'Native repository audits.',
    'bin.cmd.initWork': 'Initialize an SDD feature in .brain/.',
    'bin.cmd.specify': 'Generate spec.md (EARS), initializing the feature if needed.',
    'bin.cmd.plan': 'Generate plan.md.',
    'bin.cmd.tasks': 'Generate tasks.md.',
    'bin.cmd.implement': 'Run tasks (checkpoint or batch).',
    'bin.cmd.analyze': 'Audit coherence and spec drift.',
    'bin.cmd.sync': 'Publish backlog tickets as issues.',
    'bin.cmd.syncPull': 'Import GitHub issues as tickets.',
    'bin.cmd.pull': 'Alias of sync:pull.',
    'bin.cmd.sanity': 'Audit ticket coherence.',
    'bin.cmd.watch': 'Continuous synchronization.',
    'bin.cmd.normalize': 'Normalize imported tickets.',
    'bin.cmd.complete': 'Close a ticket delivery.',
    'bin.cmd.ticketNew': 'Create a ticket, reserve its id on GitHub and publish it.',
    'bin.cmd.hotfix': 'Create an emergency ticket.',
    'bin.cmd.power': 'Install, inspect or list optional superpower packs.',
    'bin.cmd.upgrade': 'Refresh engine assets and installed power packs.',
    'bin.cmd.hydrate': 'Clone and hydrate missing sidecars from the topology map.',

    'init.agentsHeading': 'Agent CLI engine for this session',
    'init.customAgentPrompt': 'Custom agent name',
    'init.selectOption': 'Select an option',
    'init.customAgentLabel': 'Custom',
    'init.defaultSuffix': '(default)',
    'init.projectPrompt': 'Project ID or GitHub Project Kanban URL (empty to skip)',
    'init.projectFormat': '  Unrecognized format. Use a number or a URL like https://github.com/orgs/MyOrg/projects/5',
    'init.projectOwnerPrompt': 'Project owner (user or organization)',
    'init.projectWarning': '  Warning: could not verify the Project (missing "project" scope?). It will be saved anyway.',
    'init.syncPull': 'Syncing tickets from GitHub (sync-pull)...',
    'init.syncPullFailed': '[init-brain] sync-pull could not complete. Continuing with local state.',
    'init.hydrateFailed': '[init-brain] {failed} sidecar(s) could not be hydrated. Review the errors above and retry with "brain hydrate".',
    'init.gitignoreCreated': '[init-brain] Created .gitignore for local agent, runtime and build artifacts.',
    'init.gitignoreUpdated': '[init-brain] Updated the managed brain-corp block in .gitignore.',
    'init.gitignoreFailed': '[init-brain] Could not update .gitignore: {error}',
    'hydrate.heading': '[hydrate] Hydrating sidecars from config/system-map.json...',
    'hydrate.empty': '[hydrate] No sidecars registered; nothing to hydrate.',
    'hydrate.skipped': '  [skip] {repo}: already initialized at {path}.',
    'hydrate.cloning': '  [clone] {repo} -> {path}',
    'hydrate.cloned': '  [ok] {repo} cloned successfully.',
    'hydrate.failed': '  [error] {repo} could not be hydrated: {error}',
    'hydrate.summary': '[hydrate] {cloned} cloned, {synced} submodule(s) synchronized, {skipped} skipped, {failed} failed.',
    'hydrate.pathMissing': 'The repository has no "path" configured in config/system-map.json.',
    'hydrate.pathOutsideRoot': 'Sidecar path "{path}" must stay inside the brain-corp root.',
    'hydrate.noRemote': 'Sidecar "{repo}" has no "remote" or "sshUrl" to clone from.',
    'hydrate.gitFailed': '"git clone" exited with code {status}.',
    'hydrate.submodulesDetected': '[hydrate] .gitmodules detected; synchronizing Git submodules...',
    'hydrate.submodulesSynced': '[hydrate] Git submodules synchronized.',
    'hydrate.submodulesFailed': '[hydrate] Git submodule synchronization failed: {error}',
    'hydrate.submoduleSynced': '  [submodule] {repo}: synchronized at {path}.',
    'hydrate.submoduleIncomplete': 'Submodule "{repo}" at {path} is registered but not initialized. {error}',
    'hydrate.submoduleNotInitialized': 'Run "git submodule update --init --recursive" manually.',
    'hydrate.submoduleOutOfSync': 'Submodule "{repo}" at {path} is initialized but out of sync with the container index.',
    'hydrate.orphanGitlink': 'Repository "{repo}" is tracked as a gitlink at {path}, but it is not declared in .gitmodules. Refusing to clone over the index entry; repair .gitmodules or remove the gitlink.',
    'init.watcherActive': 'Watcher already active (PID {pid}).',
    'init.watcherPrompt': 'Enable real-time watcher (every 45s)?',
    'init.watcherOff': 'Watcher not enabled.',
    'init.watcherStarted': 'Watcher started in background (PID {pid}).',
    'init.onboardingTitle': '=== brain-corp · Initial onboarding ===',
    'init.githubUserDetected': 'GitHub user detected: {user}',
    'init.configSaved': 'Configuration saved to .brainrc.json:',
    'init.githubUser': 'GitHub user',
    'init.project': 'Project',
    'init.defaultAgent': 'Default agent',
    'init.notConfigured': 'not configured',
    'init.sessionTitle': '=== brain-corp · Session ===',
    'init.user': 'User',
    'init.focusPrompt': 'Session focus (module, task or sidecar; empty = global analysis)',
    'init.globalAnalysis': 'global analysis',
    'init.sessionConfigured': 'Session configured:',
    'init.agent': 'Agent',
    'init.focus': 'Focus',
    'init.suggestion': 'Suggestion: use /cross-analyze <topic> to open a ticket or /init-work <TICK-XXX> to start its SDD spec in .brain/features/.',
    'init.watcherStopped': 'Watcher stopped (PID {pid}).',
    'init.watcherStopError': '[init-brain] Could not stop watcher (PID {pid}): {error}',
    'init.launching': 'Launching {agent}...',
    'init.workspaceMissing': '[init-brain] Unconfigured workspace: no config/system-map.json with valid sidecars.',
    'init.setupStarting': '[init-brain] Starting setup wizard in the current directory...',
    'init.sidecarsMissing': 'The workspace still has no sidecars configured. Run "brain setup" in this directory before starting the session.',
    'init.assetsVerified': '[init-brain] Agent assets verified: {created} new file(s), {skipped} already existing.',
    'init.assetsDeployed': '[init-brain] Prompts/skills/SDD templates deployed to {dir}.',
    'init.upgradeRecommended': '[init-brain] Workspace assets were deployed with v{previous} and the engine is v{current}. Run "brain upgrade" to refresh engine assets and installed power packs.',
    'init.upgradePrompt': 'Workspace assets were deployed with v{previous} and the engine is v{current}. Refresh them now with brain upgrade?',
    'init.upgradeRunning': '[init-brain] Running brain upgrade...',
    'init.upgradeFailed': '[init-brain] brain upgrade failed: {error}',
    'init.launchError': 'Could not launch agent "{agent}": {error}. Check it is installed and available in PATH.',
    'init.ghMissing': 'GitHub CLI (gh) not found. Install it from https://cli.github.com/.',
    'init.ghFailed': 'Command "gh {command}" failed.',
    'init.ghSession': 'GitHub CLI has no active session. Run "gh auth login" and try again.',
    'init.ghUser': 'Could not get the authenticated GitHub user.',
    'init.badConfig': '.brainrc.json exists but is not valid JSON: {error}',

    'update.available': '\n[update] A new version of brain-corp is available: v{latest} (current: v{current}).',
    'update.prompt': 'Do you want to update brain-corp to v{latest} now?',
    'update.skipped': '[update] Update skipped. Continuing with the current version.',
    'update.installing': '[update] Installing brain-corp v{latest} globally...',
    'update.installed': '[update] brain-corp v{latest} installed. Restart the CLI to use the new version.',
    'update.failed': '[update] Could not update automatically: {error}',
    'update.commandHint': '[update] Run this command to update: {command}',

    'sdd.help': `brain SDD (.brain/)

Usage:
  brain <command> <TICK-XXX> [options]

Commands:
  init-work   Create .brain/features/<ticket>/ and contract if it crosses sidecars.
  specify     Generate spec.md in EARS format (initializes the feature if needed).
  plan        Generate plan.md.
  tasks       Generate tasks.md.
  implement   Guide task execution (checkpoint or batch).
  analyze     Audit coherence and detect spec drift.

Options:
  --repo <id>        Base repository (required if ticket is "shared").
  --force            Overwrite the phase file if it exists.
  --mode <mode>      implement: checkpoint (default) | batch.
  --complete <TID>   implement: mark a task as completed.
  --superpower <id>  implement: enable a superpower (e.g. tdd). Repeatable.
  --no-write         analyze: do not write analysis.md.
  --json             JSON output.
  --help             Show this help.`,
    'sdd.unknownCommand': 'Unknown command: {name}. Use: {commands}.',
    'sdd.missingTicket': 'Missing ticket for "{command}". Usage: brain {command} TICK-XXX.',
    'sdd.failMissingValue': 'Missing value for {option}',
    'sdd.failUnknownOption': 'Unknown option: {option}',
    'sdd.featureInitialized': '[sdd] Feature {ticket} initialized at {dir}',
    'sdd.autoInit': '[sdd] Feature {ticket} initialized automatically at {dir}',
    'sdd.repository': '[sdd] Repository: {repo} ({domain})',
    'sdd.templates': '[sdd] Templates: {created} new, {skipped} existing.',
    'sdd.contractCreated': '[sdd] contract.md generated (cross-sidecar integration detected).',
    'sdd.contractExists': '[sdd] contract.md already existed.',
    'sdd.nextInit': '[sdd] Next: brain specify {ticket}',
    'sdd.generated': '[sdd] Generated {file}',
    'sdd.exists': '[sdd] Already exists {file} (use --force to regenerate).',
    'sdd.next': '[sdd] Next: brain {command} {ticket}',
    'sdd.noPending': '[sdd] No pending tasks.',
    'sdd.batchPending': '[sdd] Batch: {count} pending task(s).',
    'sdd.taskCompleted': '[sdd] Task {task} marked as completed.',
    'sdd.tddPassed': '[sdd] TDD gate passed: {command}',
    'sdd.nextTask': '[sdd] Next task: {id}',
    'sdd.completeHint': '[sdd] When done: brain implement {ticket} --complete {id}',
    'sdd.analysisStatus': '[sdd] Analysis {ticket}: {status}',
    'sdd.analysisMetrics': '[sdd] Requirements: {requirements} · tasks: {done}/{total} completed.',
    'sdd.analysisReport': '[sdd] Report: {file}',

    'audit.help': `brain-corp · Audits

Usage:
  brain audit <audit> [options]

Audits:
  dead-code       Detect orphan exports and estimate bundle savings.
  debt-radar      TODO/FIXME/any markers with git age and cross-sidecar friction.
  contract-guard  Prevent breaking changes in schemas and contract.md.
  security-scan   Compare active EARS spec requirements with code controls.

Options:
  --root <dir>     Workspace root (defaults to current directory).
  --repo <id>      Limit the audit to a system-map repository.
  --ticket <id>    security-scan: use a specific feature.
  --base <ref>     contract-guard: diff range against a base ref (base...HEAD).
  --json           Emit the report as JSON.
  --help           Show this help.`,
    'audit.unknown': 'Unknown audit: {name}',
    'audit.buildMissing': 'Audit build not found in dist/. Run "npm run build". ({error})',
    'audit.noFindings': 'No findings.',
    'audit.missingValue': 'Missing value for {option}',
    'audit.unknownOption': 'Unknown option: {option}',

    'hotfix.missingValue': 'Missing value for {option}',
    'hotfix.unknownArg': 'Unrecognized argument: {arg}',
    'hotfix.missingTitle': 'Missing --title (hotfix title).',
    'hotfix.missingDomain': 'Missing --domain (registered sidecar id or "shared").',
    'hotfix.missingModule': 'Missing --module (commit module, e.g. inventory).',
    'hotfix.missingSpecImpact': 'Missing --spec-impact. Use "none" or a reference to the spec/tasks.md amendment.',
    'hotfix.sharedRepoRequired': 'Domain "shared" requires --repo with the sidecar or "root" for brain-corp.',
    'hotfix.readMapError': 'Could not read config/system-map.json: {error}',
    'hotfix.noRepoForDomain': 'No repository configured for domain {domain}. Use --repo.',
    'hotfix.maxTickets': 'No TICK IDs left (maximum TICK-999).',
    'hotfix.invalidDomain': 'Invalid domain: {domain}. Register the sidecar in config/system-map.json or use one of: {domains}.',
    'hotfix.notGitRepo': 'Path {path} is not a valid git repository.',
    'hotfix.dirtyRepo': '[hotfix] Repository {repo} has uncommitted changes; the branch will be created on the current state.',
    'hotfix.ticketCreated': '[hotfix] Ticket created: {ticket}',
    'hotfix.dryRunTicket': '[hotfix] dry-run: ticket was not written.',
    'hotfix.branch': '[hotfix] Branch: {branch} ({repo})',
    'hotfix.suggestedCommit': '[hotfix] Suggested commit: {commit}',
    'hotfix.specImpact': '[hotfix] Spec impact: {impact}',
    'hotfix.next': '[hotfix] Next: brain sanity --write',
    'hotfix.issueCreated': '[hotfix] Issue #{issue} created.',
    'hotfix.branchError': '[hotfix] Error creating branch: {error}',
    'hotfix.issueNotPublished': '[hotfix] The issue was not published (--no-publish).',
    'hotfix.publishError': '[hotfix] Error publishing issue: {error}',

    'ticketcreate.help': `brain ticket:new

Creates a ticket and reserves its TICK id against GitHub Issues before writing
anything locally. The issue is created immediately and github_issue is stored in
the ticket frontmatter.

Usage:
  brain ticket:new --title "<title>" --domain <sidecar|shared> [options]

Options:
  --title <title>           Ticket title (required).
  --domain <id>             Registered sidecar id or "shared" (required).
  --body-file <file>        Markdown body for the ticket (frontmatter is ignored).
  --context <text>          Context used when --body-file is omitted.
  --slug <slug>             File slug (default: derived from the title).
  --id <TICK-XXX>           Request a specific id; fails if it is already taken.
  --dependencies <ids>      Comma-separated TICK ids.
  --author <name>           Ticket author (default: "Brain-Corp Analyst").
  --repo <owner/name>       GitHub repository for the issue.
  --no-publish              Create the ticket locally without contacting GitHub.
  --dry-run                 Show the selected id without writing or publishing.
  --json                    Print the result as JSON.
  --help                    Show this help.`,
    'ticketcreate.missingValue': 'Missing value for {option}',
    'ticketcreate.unknownArg': 'Unrecognized argument: {arg}',
    'ticketcreate.missingTitle': 'Missing --title.',
    'ticketcreate.missingDomain': 'Missing --domain (registered sidecar id or "shared").',
    'ticketcreate.invalidDependency': 'Invalid dependency "{dependency}"; expected TICK-XXX.',
    'ticketcreate.bodyFileMissing': 'Body file not found: {file}',
    'ticketcreate.bodyFileEmpty': 'Body file is empty: {file}',
    'ticketcreate.invalidDomain': 'Invalid domain: {domain}. Use one of: {domains}.',
    'ticketcreate.defaultContext': 'New ticket: {title}.',
    'ticketcreate.defaultRequirement': '- Describe the verifiable requirements to close the gap.',
    'ticketcreate.defaultArchitecture': '- Describe the affected repositories, domains and layers in {domain}.',
    'ticketcreate.dryRun': '[ticket:new] dry-run: next available id is {id}. Nothing was written.',
    'ticketcreate.created': '[ticket:new] Ticket {id} created: {ticket}',
    'ticketcreate.issueCreated': '[ticket:new] Issue #{issue} created ({url}).',
    'ticketcreate.localOnly': '[ticket:new] Warning: the ticket was created locally without a GitHub issue (--no-publish).',

    'ticket.hotfix.impactNone': 'none (no governing spec affected).',
    'ticket.hotfix.defaultContext': 'Emergency fix outside the full SDD flow. Scope must remain minimal and verifiable.',
    'ticket.hotfix.emergencyTitle': 'Emergency hotfix: {title}.',
    'ticket.hotfix.impactDeclared': 'Declared spec impact: {impact}',
    'ticket.hotfix.requirementCommit': '- Record the change with commit `fix({module}): {title}`.',
    'ticket.hotfix.requirementBranch': '- Work on branch `{branch}` of repository `{repo}`.',
    'ticket.hotfix.requirementQuality': '- Validate the change with the sidecar quality gates (typecheck/build/tests).',
    'ticket.hotfix.requirementImpact': '- Spec impact: {impact}',
    'ticket.hotfix.requirementAmend': '- If the change alters an existing spec, include the amendment in the same PR.',
    'ticket.hotfix.architectureDomain': '- Domain: `{domain}`.',
    'ticket.hotfix.architectureRepo': '- Repository: `{repo}`.',
    'ticket.hotfix.architectureBranch': '- Branch: `{branch}`.',
    'ticket.hotfix.architectureScope': '- Scope limited to the hotfix; any extension requires an additional ticket.',
    'ticket.normalize.noDescription': '(No description provided in the issue.)',
    'ticket.normalize.autoNote': '> _Ticket automatically normalized by brain-corp. Pending refinement by the Analyst Architect._',
    'ticket.normalize.reqAnalysis': '- Complete the functional analysis of the requirement described in the context.',
    'ticket.normalize.reqContracts': '- Define the data contracts, endpoints, queries or mutations affected in `{domain}`.',
    'ticket.normalize.reqValidations': '- Specify validations, error handling and verifiable acceptance criteria.',
    'ticket.normalize.reqMigrations': '- Identify migrations, compatibility and existing data that must be preserved.',
    'ticket.normalize.archRepo': '- Target repository: `{domain}`.',
    'ticket.normalize.archLayers': '- Affected layers: {layers}',
    'ticket.normalize.archDependencies': '- Review dependencies with other sidecars and the impact on isolation, data and synchronization.',

    'pr.help': `brain-corp pr

Usage:
  brain pr <TICK-XXX> [options]

Options:
  --ticket <id>        Ticket ID (also accepted as the first positional argument).
  --repo <id>          Base repository (required when target_domain is "shared").
  --base <branch>      Base branch (default: repository baseBranch, origin/HEAD, or main).
  --title <title>      PR title (default: "<TICK>: <ticket title>").
  --summary <text>     Summary inserted in the PR template.
  --spec-impact <text> Spec impact section (default: none).
  --body-file <file>   Use a custom PR body instead of the bundled template.
  --lang <en|es>       Template language (default: workspace language).
  --draft              Create the PR as a draft.
  --dry-run            Print the rendered body and gh command without creating the PR.
  --no-gate            Skip the automatic contract-guard gate.
  --json               Print the result as JSON.
  --help               Show this help.

The command does not run commit or push. The branch must already exist on the remote.
Preflight: fails if the current branch equals the base, if the branch or base is not published to origin, or if origin is missing; warns about uncommitted changes.
Contract gate: runs contract-guard against --base and blocks the PR on high-severity findings when the target repository participates in a provider/client relationship.`,
    'pr.missingValue': 'Missing value for {option}',
    'pr.unknownOption': 'Unknown option: {option}',
    'pr.ticketRequired': 'A ticket is required. Usage: brain pr TICK-XXX.',
    'pr.ticketNotFound': 'Ticket {ticket} was not found in .agents/tickets/.',
    'pr.ticketAmbiguous': 'Ticket {ticket} is ambiguous; it matches several files.',
    'pr.repoRequired': 'No repository registered for domain "{domain}". Use --repo <id>.',
    'pr.templateMissing': 'Missing PR template: {file}',
    'pr.bodyFileMissing': 'Body file not found: {file}',
    'pr.dryRun': '[pr] Dry run: {title} ({repo} -> {base})',
    'pr.created': '[pr] Pull request created: {url}',
    'pr.createFailed': 'Could not create the pull request: {error}',
    'pr.preflightNoGit': 'Could not inspect git in {path}: {error}',
    'pr.preflightDetached': 'HEAD is detached in {path}. Switch to a feature branch before opening the PR.',
    'pr.preflightSameBranch': 'Current branch "{branch}" is the same as base branch "{base}". Create a feature branch, commit and push it before opening the PR.',
    'pr.preflightDirty': '{count} uncommitted change(s) in {path}. The PR will use the pushed branch; local changes will not be included. Commit or stash them first if they belong to this delivery.',
    'pr.preflightNoOrigin': 'Repository {path} has no "origin" remote. Add it and push the branch before opening the PR.',
    'pr.preflightBaseMissing': 'Base branch "{base}" does not exist on origin. Choose an existing base with --base <branch>.',
    'pr.preflightBranchMissing': 'Branch "{branch}" is not published to origin. Push it first with: git push -u origin {branch}',

    'gate.disabled': '[gate] Contract gate disabled with --no-gate.',
    'gate.skipNoRelationship': '[gate] Contract gate skipped: the repository has no provider/client relationship.',
    'gate.skipNoBuild': '[gate] Contract gate skipped: audit build not found in dist/. Run "npm run build".',
    'gate.ok': '[gate] contract-guard OK against {base} ({findings} finding(s)).',
    'gate.blocked': '[gate] contract-guard blocked with {count} high-severity finding(s) against {base}:',
    'gate.finding': '  - [{severity}] {repo}{file}: {message}',
    'gate.hint': '[gate] Resolve the contract change or bypass with --no-gate.',

    'complete.missingValue': 'Missing value for {option}',
    'complete.unknownArg': 'Unrecognized argument: {arg}',
    'complete.ticketRequired': 'You must provide a ticket. Usage: brain complete TICK-014 [PR]',
    'complete.notFound': 'Ticket {ticket} not found in .agents/tickets/.',
    'complete.ambiguous': 'Ticket {ticket} is ambiguous; it matches several files:\n  - {paths}',
    'complete.done': '[complete-ticket] {ticket} marked as done -> {path}',
    'complete.prRegistered': '[complete-ticket] PR registered: {pr}',
    'complete.issueClosed': '[complete-ticket] Issue #{issue} closed on GitHub.',
    'complete.issueCloseError': '[complete-ticket] Could not close issue #{issue}: {error}',
    'complete.issueCloseSkipped': '[complete-ticket] Issue close skipped: {reason}',
    'complete.activeCleared': '[complete-ticket] Active state cleared: {file}',
    'complete.reasonNoIssue': 'The ticket has no github_issue.',
    'complete.reasonSkipClose': 'Close skipped with --skip-close.',
    'complete.reasonDryRun': 'dry-run: gh issue close was not executed.',
    'complete.reasonAlreadyClosed': 'The issue was already closed.',

    'normalize.unknownArg': 'Unrecognized argument: {arg}',
    'normalize.none': '[normalize-ticket] No tickets with status "needs_formatting".',
    'normalize.pending': '[normalize-ticket] {count} pending ticket(s):\n',
    'normalize.issue': 'issue',
    'normalize.noIssue': 'no issue',
    'normalize.title': 'title',
    'normalize.noTitle': '(no title)',
    'normalize.domain': 'inferred domain',
    'normalize.preview': 'preview',
    'normalize.noIssueNumber': 'Could not determine the issue number for {file}',
    'normalize.issueUpdated': '[normalize-ticket] Issue #{issue} updated from {file}.',
    'normalize.normalized': '[normalize-ticket] {file} -> {domain}{suffix}',
    'normalize.issueSuffix': ' (issue #{issue} updated)',
    'normalize.itemError': '[normalize-ticket] {file}: error -> {error}',
    'normalize.summary': '[normalize-ticket] Summary: {normalized} normalized, {failed} failed.',
    'normalize.sharedImpact': 'shared contracts between sidecars, data mapping and potential integrations.',
    'normalize.repoImpact': 'repository `{repo}`.',
    'normalize.repoImpactDetail': 'repository `{repo}`{role}{stack}.',

    'sync.configMissing': '[sync-github] .brainrc.json does not exist. Run "brain init". Global flags/env vars will be used if present.',
    'sync.badConfig': '.brainrc.json is not valid JSON: {error}',
    'sync.missingValue': 'Missing value for {option}',
    'sync.unknownArg': 'Unrecognized argument: {arg}',
    'sync.ghMissing': 'GitHub CLI (gh) not found. Install it from https://cli.github.com/ and run "gh auth login".',
    'sync.ghSession': 'GitHub CLI has no active session. Run "gh auth login".',
    'sync.sanitySkipped': '[sync-github] Sanity check skipped by explicit configuration.',
    'sync.sanityWarn': '[sync-github] Sanity WARN: {warning}',
    'sync.sanityBlocked': 'The sanity check blocked synchronization with {count} error(s):\n{details}\nFix the tickets or run with --skip-sanity.',
    'sync.sanityOk': '[sync-github] Sanity check OK: {count} backlog ticket(s) ready to sync.',
    'sync.ticketsDirMissing': 'Tickets directory not found: {dir}',
    'sync.labelError': '[sync-github] Could not ensure label "{label}": {error}',
    'sync.projectOwnerMissing': '[sync-github] Add to Project requested, but the owner could not be determined. Use --owner or GITHUB_PROJECT_OWNER.',
    'sync.projectAdded': '[sync-github] Issue added to Project {project}.',
    'sync.projectAddError': '[sync-github] Could not add the issue to the Project: {error}',
    'sync.frontmatterUnclosed': 'Unclosed YAML frontmatter in {file}',
    'sync.projectConfigured': '[sync-github] Project configured: #{project} (owner: {owner}).',
    'sync.ownerUnknown': 'unknown',
    'sync.noTickets': '[sync-github] No tickets in backlog/. Nothing to synchronize.',
    'sync.remoteCollision': '[sync-github] {file}: id {id} is already used by GitHub issue(s) {issues}; skipped to avoid a collision. Create new tickets with "brain ticket:new" or renumber this one.',
    'sync.alreadyHasIssue': '[sync-github] {file}: already has issue #{issue}, skipped.',
    'sync.issueNumberError': 'Could not extract the issue number from gh output: {output}',
    'sync.issueCreated': '[sync-github] {file}: issue #{issue} created ({url}).',
    'sync.issueCreateError': '[sync-github] {file}: error creating issue -> {error}',
    'sync.summary': '[sync-github] Summary: {created} created, {skipped} skipped, {failed} failed.',

    'setup.help': `brain-corp setup-wizard

Usage:
  brain setup [options]

Options:
  --manual   Skip the GitHub API and register repositories by URL or local path.
  --force    Ask again even if sidecars are already configured.
  --help     Show this help.

Flow:
  1. Query all accessible repositories (personal and organizations) with:
     gh api --paginate user/repos?per_page=100 --jq "<fields>"
  2. If there are many repositories, allow filtering by organization.
  3. Show a multi-select menu: arrows to move, space to select
     and Enter to confirm.
  4. Assign a role (provider | client | standalone) to each selection.
  5. Generate config/system-map.json with sidecars/<repo-name> paths.
  6. Offer to clone with "gh repo clone <owner/repo> <path>".
  If gh is not authenticated or fails, the wizard continues in manual mode.`,
    'setup.unknownArg': 'Unrecognized argument: {arg}',
    'setup.rolePrompt': 'Sidecar role',
    'setup.roleProvider': 'provider (provides data/API to other sidecars)',
    'setup.roleClient': 'client (consumes data/API from a provider)',
    'setup.roleStandalone': 'standalone (operates autonomously)',
    'setup.roleHeading': 'Sidecar role:',
    'setup.selectOption': 'Select an option',
    'setup.roleFallback': '  Unrecognized option; "standalone" will be used.',
    'setup.rangeOutOfList': 'Range out of list: {part}',
    'setup.invalidSelection': 'Invalid selection: {part}',
    'setup.githubReposHeading': 'Repositories available on GitHub:',
    'setup.private': 'private',
    'setup.public': 'public',
    'setup.selectReposPrompt': 'Select repositories ({count} available)',
    'setup.manualSelectionPrompt': 'Select repositories by number (e.g. 1,3-5), "all", "none" or "manual"',
    'setup.filterOwnersPrompt': '{repos} repositories from {owners} organizations. Filter by organization',
    'setup.ownersHeading': 'Organizations found:',
    'setup.allOwners': 'All',
    'setup.filterOwnersInput': 'Filter by organization (number or empty for all)',
    'setup.conflict': '  Name conflict: {name} is already represented by {existing}. Skipped to keep sidecars/{id}.',
    'setup.assigned': '  Assigned: {id} ({role}) -> {path}',
    'setup.manualHeading': 'Manual registration: use a GitHub URL (https://github.com/owner/repo or git@github.com:owner/repo.git) or an existing local path.',
    'setup.manualInputPrompt': 'GitHub URL or local path (empty to finish)',
    'setup.registered': '  Registered: {id} ({role}) -> {path}',
    'setup.manualMode': 'Manual mode enabled (--manual).',
    'setup.queryingGithub': 'Querying all accessible repositories with GitHub CLI...',
    'setup.githubQueryError': '[setup-wizard] Could not query GitHub: {error}',
    'setup.continueManual': 'Continuing with manual registration by URL or local path.',
    'setup.githubNoRepos': 'GitHub returned no repositories for this account.',
    'setup.addManualPrompt': 'Add a repository by URL or local path too?',
    'setup.ghUnavailableClone': '[setup-wizard] gh is unavailable or has no active session; automatic cloning is skipped.',
    'setup.reposWithoutLocal': 'Selected repositories without a local copy:',
    'setup.clonePrompt': 'Clone them now with "gh repo clone"?',
    'setup.cloning': 'Cloning {repo} into {path}...',
    'setup.cloneExists': '  Already existed locally; skipped.',
    'setup.cloneOk': '  Cloned successfully.',
    'setup.cloneError': '  Could not clone: {error}',
    'setup.noSidecars': 'No sidecars registered in config/system-map.json.',
    'setup.registeredHeading': 'Registered sidecars:',
    'setup.roleLabel': 'Role',
    'setup.pathLabel': 'Path',
    'setup.originLabel': 'Origin',
    'setup.readlineRequired': 'runSetupWizard requires an active readline interface.',
    'setup.onboardingTitle': '=== brain-corp · Sidecar onboarding ===',
    'setup.assetsDeployed': '[setup-wizard] Base assets deployed: {count} new file(s) in .agents/, .brain/templates/ and commands.',
    'setup.alreadyConfigured': 'Sidecars are already configured in config/system-map.json.',
    'setup.addSidecarsPrompt': 'Register additional sidecars?',
    'setup.registerPrompt': 'Do you want to register repositories/sidecars in this workspace?',
    'setup.workspaceNoSidecars': 'Workspace initialized without sidecars. You can register them later with "brain setup".',
    'setup.replacePrompt': 'The current configuration does not seem to match this workspace. Replace the sidecar list?',
    'setup.nextStep': 'Next step: "brain init".',

    'syncpull.unknownArg': 'Unrecognized argument: {arg}',
    'syncpull.badConfig': '.brainrc.json is not valid JSON: {error}',
    'syncpull.ghSession': 'GitHub CLI has no active session. Run "gh auth login".',
    'syncpull.updated': '[sync-pull] #{issue}: updated to "{status}" -> {path}',
    'syncpull.newTicket': '[sync-pull] #{issue}: new ticket "{status}"{suffix} -> {path}',
    'syncpull.newTicketSuffix': ' (needs_formatting)',
    'syncpull.error': '[sync-pull] #{issue}: error -> {error}',
    'syncpull.duplicateIssue': '[sync-pull] #{issue}: duplicate github_issue in {file}; already used by {existing}. The first ticket wins.',
    'repair.normalized': '[repair] id {from} -> {to} in {file}',
    'repair.renamed': '[repair] file {from} -> {to}',
    'repair.error': '[repair] warning: {error}',
    'syncpull.summary': '[sync-pull] Summary: {created} created, {updated} updated, {unchanged} unchanged, {failed} failed ({issues} issues on GitHub).',

    'sanity.reportWritten': '[sanity-check] Report written to {path}',
    'sanity.tickets': '[sanity-check] Tickets: {tickets} (backlog: {backlog})',
    'sanity.warn': '[sanity-check] WARN  {warning}',
    'sanity.error': '[sanity-check] ERROR {error}',
    'sanity.ready': 'READY FOR SYNC',
    'sanity.blocked': 'BLOCKED',
    'sanity.summary': '[sanity-check] {status} — {errors} errors, {warnings} warnings.',

    'watch.unknownArg': '[watch-github] Unrecognized argument: {arg}',
    'watch.invalidInterval': '[watch-github] The interval must be a positive number of seconds.',

    'reset.help': `brain-corp reset

Usage:
  brain reset --repo <id> [--root <dir>]
  brain reset --all [--root <dir>]

Options:
  --repo <id>    Clear the active state (.brain/active.json) of one repository.
  --all          Clear active state in every registered repository.
  --root <dir>   Workspace root (defaults to current directory).
  --json         Print the result as JSON.
  --help         Show this help.`,
    'reset.missingValue': 'Missing value for {option}',
    'reset.unknownOption': 'Unknown option: {option}',
    'reset.needTarget': 'Specify --repo <id> or --all.',
    'reset.unknownRepo': 'No registered repository matches "{repo}".',
    'reset.removed': '[reset] Cleared {file}',
    'reset.notFound': '[reset] No active state at {file}',
    'reset.summary': '[reset] Summary: {removed} cleared, {missing} without active state.',

    'prompts.cancelled': 'cancelled',
    'prompts.selected': '{count} selected',
    'prompts.none': 'no selection',
    'prompts.yes': 'Yes',
    'prompts.no': 'No',
    'prompts.yesNoSuffix': '({yes}/{no})',
    'prompts.helpMultiple': '  ↑/↓ move · space select/deselect · Enter confirm · a all · q cancel',
    'prompts.helpSingle': '  ↑/↓ move · Enter select · q cancel',

    'agents.help': `brain-corp agents:sync

Usage:
  brain agents:sync [options]

Options:
  --root <dir>     Target workspace (defaults to current directory).
  --agent <id>     Target engine: {agents}.
  --overwrite      Overwrite existing workspace assets.
  --json           Print the result as JSON.
  --help           Show this help.

Without --agent, uses defaultAgent from .brainrc.json (or "{default}").
Redeploys prompts, skills, SDD templates, central constitution and engine commands without opening a session.`,
    'agents.missingValue': 'Missing value for {option}',
    'agents.unknownOption': 'Unknown option: {option}',
    'agents.badConfig': 'Could not read {file}: {error}',
    'agents.missingWorkspace': 'Workspace does not exist: {root}',
    'agents.engine': '[sync-agents] Engine: {agent} · workspace: {root}',
    'agents.summary': '[sync-agents] {created} new file(s), {skipped} already existing.',
    'agents.upgradeRecommended': '[sync-agents] Workspace assets were deployed with v{previous} and the engine is v{current}. Run "brain upgrade" to refresh engine assets and installed power packs.',

    'power.help': `brain-corp power

Usage:
  brain power add <pack> [options]
  brain power list [options]
  brain power status [options]

Commands:
  add     Install a superpower pack (copy-if-absent).
  list    List the available superpower packs.
  status  Show installed packs, versions and drifted/missing files.

Options:
  --root <dir>   Workspace root (defaults to current directory).
  --overwrite    Overwrite existing files (default: keep user customizations).
  --json         Print structured output.
  --help         Show this help.`,
    'power.unknownCommand': 'Unknown power command: {name}. Use: {commands}.',
    'power.missingPack': 'Missing pack. Usage: brain power add <pack>.',
    'power.unknownOption': 'Unknown option: {option}',
    'power.missingValue': 'Missing value for {option}',
    'power.missingWorkspace': 'Workspace not found: {root}',
    'power.listHeader': 'Available superpower packs:',
    'power.listEmpty': 'No superpower packs are available.',
    'power.installed': '[power] {name} v{version} installed ({created} new file(s), {skipped} kept).',
    'power.configUpdated': '[power] Configuration updated: {file}',
    'power.syncHint': '[power] Run "brain agents:sync" to deploy the read-only subagents (provider-auditor, client-auditor).',
    'power.statusHeader': 'Superpower packs status:',
    'power.statusEmpty': 'No superpower packs installed. Run "brain power list" to see the available packs.',
    'power.statusInstalled': 'installed {installed} · bundled {bundled}',
    'power.statusUnavailable': 'unavailable',
    'power.statusCurrent': 'current',
    'power.statusOutdated': 'outdated',
    'power.statusMissingPack': 'pack not bundled',
    'power.statusFilesMissing': '{count} missing file(s)',
    'power.statusFilesDrifted': '{count} drifted file(s)',
    'power.statusNotInstalled': '[power] Not installed: {packs}',
    'power.statusUpgradeHint': '[power] Run "brain upgrade" to refresh outdated packs and assets.',

    'upgrade.help': `brain-corp upgrade (engine v{engine})

Usage:
  brain upgrade [options]

Refreshes engine-managed assets and every installed power pack using a hash
manifest (.brain/managed.json). Files you customized are never overwritten:
they are reported as conflicts and the incoming version is written next to
them as "<file>.new".

Options:
  --root <dir>   Workspace root (defaults to current directory).
  --agent <id>   Target engine (defaults to defaultAgent from .brainrc.json or "{default}").
  --force        Overwrite every engine-managed file, including customized ones.
  --check        Report the engine/assets version and pack status without writing.
  --json         Print structured output.
  --help         Show this help.`,
    'upgrade.missingValue': 'Missing value for {option}',
    'upgrade.unknownOption': 'Unknown option: {option}',
    'upgrade.missingWorkspace': 'Workspace does not exist: {root}',
    'upgrade.packFailed': 'Could not refresh power "{pack}": {error}',
    'upgrade.engine': '[upgrade] Engine v{current} (workspace previously synced with v{previous}).',
    'upgrade.packs': '[upgrade] Refreshing {count} installed power pack(s).',
    'upgrade.summary': '[upgrade] {updated} file(s) updated, {unchanged} already current, {conflicts} conflict(s).',
    'upgrade.conflict': '[upgrade] Conflict: {file} was customized and kept; incoming version written to {copy}.',
    'upgrade.neverSynced': 'never',
    'upgrade.checkEngine': '[upgrade] Engine: v{engine}',
    'upgrade.checkAssets': '[upgrade] Workspace assets last synced with: v{assets}',
    'upgrade.checkStale': '[upgrade] Status: upgrade recommended. Run "brain upgrade".',
    'upgrade.checkCurrent': '[upgrade] Status: up to date.',

  },
  es: {
    'language.prompt': 'Select your preferred language / Selecciona tu idioma',
    'language.en': 'English (Recommended for technical consistency & AI parsing)',
    'language.es': 'Español',
    'language.saved': 'Idioma configurado: {lang}.',
    'language.invalid': 'Idioma inválido. Usa "en" o "es".',

    'bin.title': 'brain-corp v{version}',
    'bin.usage': 'Uso:\n  brain [comando] [opciones]\n\nComandos:',
    'bin.options': 'Opciones:\n  -h, --help       Muestra esta ayuda.\n  -v, --version    Muestra la versión.\n\nSin comando, brain ejecuta "init".',
    'bin.unknown': 'Comando no reconocido: {name}',

    'bin.cmd.init': 'Onboarding, sesión y lanzamiento del agente.',
    'bin.cmd.start': 'Alias de init.',
    'bin.cmd.setup': 'Registrar sidecars y topología del ecosistema.',
    'bin.cmd.agentsSync': 'Re-desplegar assets y comandos del motor de agente.',
    'bin.cmd.reset': 'Vaciar el estado activo de un repositorio.',
    'bin.cmd.pr': 'Crear un pull request desde un ticket con la plantilla incluida.',
    'bin.cmd.audit': 'Auditorías nativas del repositorio.',
    'bin.cmd.initWork': 'Inicializar una feature SDD en .brain/.',
    'bin.cmd.specify': 'Generar spec.md (EARS), inicializando la feature si hace falta.',
    'bin.cmd.plan': 'Generar plan.md.',
    'bin.cmd.tasks': 'Generar tasks.md.',
    'bin.cmd.implement': 'Ejecutar tareas (checkpoint o batch).',
    'bin.cmd.analyze': 'Auditar coherencia y spec drift.',
    'bin.cmd.sync': 'Publicar tickets del backlog como issues.',
    'bin.cmd.syncPull': 'Importar issues de GitHub como tickets.',
    'bin.cmd.pull': 'Alias de sync:pull.',
    'bin.cmd.sanity': 'Auditar coherencia de tickets.',
    'bin.cmd.watch': 'Sincronización continua.',
    'bin.cmd.normalize': 'Normalizar tickets importados.',
    'bin.cmd.complete': 'Cerrar la entrega de un ticket.',
    'bin.cmd.ticketNew': 'Crear un ticket, reservar su id en GitHub y publicarlo.',
    'bin.cmd.hotfix': 'Crear un ticket de emergencia.',
    'bin.cmd.power': 'Instalar, inspeccionar o listar packs opcionales de superpoderes.',
    'bin.cmd.upgrade': 'Refrescar assets del motor y packs de superpoderes instalados.',
    'bin.cmd.hydrate': 'Clonar e hidratar los sidecars faltantes desde el mapa de topología.',

    'init.agentsHeading': 'Motor de agente CLI para esta sesión',
    'init.customAgentPrompt': 'Nombre del agente personalizado',
    'init.selectOption': 'Selecciona una opción',
    'init.customAgentLabel': 'Personalizado',
    'init.defaultSuffix': '(por defecto)',
    'init.projectPrompt': 'Project ID o URL del GitHub Project Kanban (vacío para omitir)',
    'init.projectFormat': '  Formato no reconocido. Usa un número o una URL como https://github.com/orgs/MiOrg/projects/5',
    'init.projectOwnerPrompt': 'Propietario del Project (usuario u organización)',
    'init.projectWarning': '  Aviso: no se pudo verificar el Project (puede faltar el scope "project"). Se guardará igualmente.',
    'init.syncPull': 'Sincronizando tickets desde GitHub (sync-pull)...',
    'init.syncPullFailed': '[init-brain] sync-pull no pudo completarse. Se continúa con el estado local.',
    'init.hydrateFailed': '[init-brain] No se pudieron hidratar {failed} sidecar(s). Revisa los errores anteriores y reintenta con "brain hydrate".',
    'init.gitignoreCreated': '[init-brain] Se creó .gitignore para artefactos locales de agentes, runtime y builds.',
    'init.gitignoreUpdated': '[init-brain] Se actualizó el bloque gestionado de brain-corp en .gitignore.',
    'init.gitignoreFailed': '[init-brain] No se pudo actualizar .gitignore: {error}',
    'hydrate.heading': '[hydrate] Hidratando sidecars desde config/system-map.json...',
    'hydrate.empty': '[hydrate] No hay sidecars registrados; nada que hidratar.',
    'hydrate.skipped': '  [skip] {repo}: ya está inicializado en {path}.',
    'hydrate.cloning': '  [clone] {repo} -> {path}',
    'hydrate.cloned': '  [ok] {repo} clonado correctamente.',
    'hydrate.failed': '  [error] No se pudo hidratar {repo}: {error}',
    'hydrate.summary': '[hydrate] {cloned} clonados, {synced} submódulo(s) sincronizados, {skipped} omitidos, {failed} fallidos.',
    'hydrate.pathMissing': 'El repositorio no tiene "path" configurado en config/system-map.json.',
    'hydrate.pathOutsideRoot': 'La ruta del sidecar "{path}" debe permanecer dentro de la raíz de brain-corp.',
    'hydrate.noRemote': 'El sidecar "{repo}" no tiene "remote" ni "sshUrl" para clonar.',
    'hydrate.gitFailed': '"git clone" terminó con código {status}.',
    'hydrate.submodulesDetected': '[hydrate] Se detectó .gitmodules; sincronizando submódulos Git...',
    'hydrate.submodulesSynced': '[hydrate] Submódulos Git sincronizados.',
    'hydrate.submodulesFailed': '[hydrate] La sincronización de submódulos Git falló: {error}',
    'hydrate.submoduleSynced': '  [submodule] {repo}: sincronizado en {path}.',
    'hydrate.submoduleIncomplete': 'El submódulo "{repo}" en {path} está registrado pero no inicializado. {error}',
    'hydrate.submoduleNotInitialized': 'Ejecuta "git submodule update --init --recursive" manualmente.',
    'hydrate.submoduleOutOfSync': 'El submódulo "{repo}" en {path} está inicializado pero desincronizado con el índice del contenedor.',
    'hydrate.orphanGitlink': 'El repositorio "{repo}" está registrado como gitlink en {path}, pero no está declarado en .gitmodules. Se evita clonar sobre la entrada del índice; repara .gitmodules o elimina el gitlink.',
    'init.watcherActive': 'Watcher ya activo (PID {pid}).',
    'init.watcherPrompt': '¿Activar watcher en tiempo real (cada 45s)?',
    'init.watcherOff': 'Watcher no activado.',
    'init.watcherStarted': 'Watcher iniciado en segundo plano (PID {pid}).',
    'init.onboardingTitle': '=== brain-corp · Onboarding inicial ===',
    'init.githubUserDetected': 'Usuario de GitHub detectado: {user}',
    'init.configSaved': 'Configuración guardada en .brainrc.json:',
    'init.githubUser': 'GitHub user',
    'init.project': 'Project',
    'init.defaultAgent': 'Agente por defecto',
    'init.notConfigured': 'sin configurar',
    'init.sessionTitle': '=== brain-corp · Sesión ===',
    'init.user': 'Usuario',
    'init.focusPrompt': 'Foco de la sesión (módulo, tarea o sidecar; vacío = análisis global)',
    'init.globalAnalysis': 'análisis global',
    'init.sessionConfigured': 'Sesión configurada:',
    'init.agent': 'Agente',
    'init.focus': 'Foco',
    'init.suggestion': 'Sugerencia: usa /cross-analyze <tema> para abrir un ticket o /init-work <TICK-XXX> para iniciar su spec SDD en .brain/features/.',
    'init.watcherStopped': 'Watcher detenido (PID {pid}).',
    'init.watcherStopError': '[init-brain] No se pudo detener el watcher (PID {pid}): {error}',
    'init.launching': 'Lanzando {agent}...',
    'init.workspaceMissing': '[init-brain] Workspace sin configurar: no hay config/system-map.json con sidecars válidos.',
    'init.setupStarting': '[init-brain] Iniciando setup wizard en el directorio actual...',
    'init.sidecarsMissing': 'El workspace sigue sin sidecars configurados. Ejecuta "brain setup" en este directorio antes de iniciar la sesión.',
    'init.assetsVerified': '[init-brain] Assets del agente verificados: {created} archivo(s) nuevos, {skipped} ya existentes.',
    'init.assetsDeployed': '[init-brain] Prompts/skills/plantillas SDD desplegados en {dir}.',
    'init.upgradeRecommended': '[init-brain] Los assets del workspace se desplegaron con v{previous} y el motor es v{current}. Ejecuta "brain upgrade" para refrescar assets y packs instalados.',
    'init.upgradePrompt': 'Los assets del workspace se desplegaron con v{previous} y el motor es v{current}. ¿Refrescarlos ahora con brain upgrade?',
    'init.upgradeRunning': '[init-brain] Ejecutando brain upgrade...',
    'init.upgradeFailed': '[init-brain] brain upgrade falló: {error}',
    'init.launchError': 'No se pudo lanzar el agente "{agent}": {error}. Verifica que esté instalado y disponible en el PATH.',
    'init.ghMissing': 'No se encontró el CLI de GitHub (gh). Instálalo desde https://cli.github.com/.',
    'init.ghFailed': 'El comando "gh {command}" falló.',
    'init.ghSession': 'El CLI de GitHub no tiene una sesión activa. Ejecuta "gh auth login" y vuelve a intentar.',
    'init.ghUser': 'No se pudo obtener el usuario autenticado de GitHub.',
    'init.badConfig': '.brainrc.json existe pero no es JSON válido: {error}',

    'update.available': '\n[update] Hay una nueva versión de brain-corp disponible: v{latest} (actual: v{current}).',
    'update.prompt': '¿Deseas actualizar brain-corp a v{latest} ahora?',
    'update.skipped': '[update] Actualización omitida. Se continúa con la versión actual.',
    'update.installing': '[update] Instalando brain-corp v{latest} de forma global...',
    'update.installed': '[update] brain-corp v{latest} instalado. Reinicia el CLI para usar la nueva versión.',
    'update.failed': '[update] No se pudo actualizar automáticamente: {error}',
    'update.commandHint': '[update] Ejecuta este comando para actualizar: {command}',

    'sdd.help': `brain SDD (.brain/)

Uso:
  brain <comando> <TICK-XXX> [opciones]

Comandos:
  init-work   Crea .brain/features/<ticket>/ y el contrato si cruza sidecars.
  specify     Genera spec.md en formato EARS (inicializa la feature si hace falta).
  plan        Genera plan.md.
  tasks       Genera tasks.md.
  implement   Guía la ejecución de tareas (checkpoint o batch).
  analyze     Audita coherencia y detecta spec drift.

Opciones:
  --repo <id>        Repositorio base (obligatorio si el ticket es "shared").
  --force            Sobrescribe el archivo de la fase si ya existe.
  --mode <modo>      implement: checkpoint (default) | batch.
  --complete <TID>   implement: marca una tarea como completada.
  --superpower <id>  implement: activa un superpoder (ej. tdd). Repetible.
  --no-write         analyze: no escribe analysis.md.
  --json             Salida JSON.
  --help             Muestra esta ayuda.`,
    'sdd.unknownCommand': 'Comando no reconocido: {name}. Usa: {commands}.',
    'sdd.missingTicket': 'Falta el ticket para "{command}". Uso: brain {command} TICK-XXX.',
    'sdd.failMissingValue': 'Falta el valor para {option}',
    'sdd.failUnknownOption': 'Opción desconocida: {option}',
    'sdd.featureInitialized': '[sdd] Feature {ticket} inicializada en {dir}',
    'sdd.autoInit': '[sdd] Feature {ticket} inicializada automáticamente en {dir}',
    'sdd.repository': '[sdd] Repositorio: {repo} ({domain})',
    'sdd.templates': '[sdd] Plantillas: {created} nuevas, {skipped} existentes.',
    'sdd.contractCreated': '[sdd] contract.md generado (integración entre sidecars detectada).',
    'sdd.contractExists': '[sdd] contract.md ya existía.',
    'sdd.nextInit': '[sdd] Siguiente: brain specify {ticket}',
    'sdd.generated': '[sdd] Generado {file}',
    'sdd.exists': '[sdd] Ya existe {file} (usa --force para regenerar).',
    'sdd.next': '[sdd] Siguiente: brain {command} {ticket}',
    'sdd.noPending': '[sdd] No quedan tareas pendientes.',
    'sdd.batchPending': '[sdd] Batch: {count} tarea(s) pendientes.',
    'sdd.taskCompleted': '[sdd] Tarea {task} marcada como completada.',
    'sdd.tddPassed': '[sdd] Gate TDD superado: {command}',
    'sdd.nextTask': '[sdd] Siguiente tarea: {id}',
    'sdd.completeHint': '[sdd] Al terminar: brain implement {ticket} --complete {id}',
    'sdd.analysisStatus': '[sdd] Análisis {ticket}: {status}',
    'sdd.analysisMetrics': '[sdd] Requisitos: {requirements} · tareas: {done}/{total} completadas.',
    'sdd.analysisReport': '[sdd] Reporte: {file}',

    'audit.help': `brain-corp · Auditorías

Uso:
  brain audit <auditoría> [opciones]

Auditorías:
  dead-code       Detecta exports huérfanos y estima ahorro de bundle.
  debt-radar      Marcadores TODO/FIXME/any con antigüedad git y fricción entre sidecars.
  contract-guard  Previene breaking changes en esquemas y contract.md.
  security-scan   Contrasta requisitos EARS de la spec activa con el código.

Opciones:
  --root <dir>     Raíz del workspace (por defecto, el directorio actual).
  --repo <id>      Limita la auditoría a un repositorio del system-map.
  --ticket <id>    security-scan: usa una feature concreta.
  --base <ref>     contract-guard: compara el rango contra una referencia base (base...HEAD).
  --json           Emite el reporte en JSON.
  --help           Muestra esta ayuda.`,
    'audit.unknown': 'Auditoría desconocida: {name}',
    'audit.buildMissing': 'No se encontró el build de auditorías en dist/. Ejecuta "npm run build". ({error})',
    'audit.noFindings': 'Sin hallazgos.',
    'audit.missingValue': 'Falta el valor para {option}',
    'audit.unknownOption': 'Opción desconocida: {option}',

    'hotfix.missingValue': 'Falta el valor para {option}',
    'hotfix.unknownArg': 'Argumento no reconocido: {arg}',
    'hotfix.missingTitle': 'Falta --title (título del hotfix).',
    'hotfix.missingDomain': 'Falta --domain (id de sidecar registrado o "shared").',
    'hotfix.missingModule': 'Falta --module (módulo del commit, ej. inventory).',
    'hotfix.missingSpecImpact': 'Falta --spec-impact. Usa "none" o una referencia a la enmienda de la spec/tasks.md.',
    'hotfix.sharedRepoRequired': 'El dominio "shared" requiere --repo con el sidecar o "root" para brain-corp.',
    'hotfix.readMapError': 'No se pudo leer config/system-map.json: {error}',
    'hotfix.noRepoForDomain': 'No hay repositorio configurado para el dominio {domain}. Usa --repo.',
    'hotfix.maxTickets': 'No quedan IDs TICK disponibles (máximo TICK-999).',
    'hotfix.invalidDomain': 'Dominio inválido: {domain}. Registra el sidecar en config/system-map.json o usa uno de: {domains}.',
    'hotfix.notGitRepo': 'La ruta {path} no es un repositorio git válido.',
    'hotfix.dirtyRepo': '[hotfix] El repositorio {repo} tiene cambios sin commitear; la rama se creará sobre el estado actual.',
    'hotfix.ticketCreated': '[hotfix] Ticket creado: {ticket}',
    'hotfix.dryRunTicket': '[hotfix] dry-run: no se escribió el ticket.',
    'hotfix.branch': '[hotfix] Rama: {branch} ({repo})',
    'hotfix.suggestedCommit': '[hotfix] Commit sugerido: {commit}',
    'hotfix.specImpact': '[hotfix] Spec impact: {impact}',
    'hotfix.next': '[hotfix] Siguiente: brain sanity --write',
    'hotfix.issueCreated': '[hotfix] Issue #{issue} creado.',
    'hotfix.branchError': '[hotfix] Error al crear la rama: {error}',
    'hotfix.issueNotPublished': '[hotfix] El issue no se publicó (--no-publish).',
    'hotfix.publishError': '[hotfix] Error al publicar el issue: {error}',

    'ticketcreate.help': `brain ticket:new

Crea un ticket y reserva su id TICK contra GitHub Issues antes de escribir nada
en local. El issue se crea de inmediato y github_issue queda en el frontmatter.

Uso:
  brain ticket:new --title "<título>" --domain <sidecar|shared> [opciones]

Opciones:
  --title <título>          Título del ticket (obligatorio).
  --domain <id>             Id de sidecar registrado o "shared" (obligatorio).
  --body-file <archivo>     Cuerpo Markdown del ticket (se ignora su frontmatter).
  --context <texto>         Contexto usado si se omite --body-file.
  --slug <slug>             Slug del archivo (por defecto: derivado del título).
  --id <TICK-XXX>           Solicita un id concreto; falla si ya está ocupado.
  --dependencies <ids>      Ids TICK separados por comas.
  --author <nombre>         Autor del ticket (por defecto: "Brain-Corp Analyst").
  --repo <owner/name>       Repositorio de GitHub para el issue.
  --no-publish              Crea el ticket localmente sin contactar GitHub.
  --dry-run                 Muestra el id seleccionado sin escribir ni publicar.
  --json                    Imprime el resultado como JSON.
  --help                    Muestra esta ayuda.`,
    'ticketcreate.missingValue': 'Falta el valor para {option}',
    'ticketcreate.unknownArg': 'Argumento no reconocido: {arg}',
    'ticketcreate.missingTitle': 'Falta --title.',
    'ticketcreate.missingDomain': 'Falta --domain (id de sidecar registrado o "shared").',
    'ticketcreate.invalidDependency': 'Dependencia inválida "{dependency}"; se espera TICK-XXX.',
    'ticketcreate.bodyFileMissing': 'No se encontró el archivo de cuerpo: {file}',
    'ticketcreate.bodyFileEmpty': 'El archivo de cuerpo está vacío: {file}',
    'ticketcreate.invalidDomain': 'Dominio inválido: {domain}. Usa uno de: {domains}.',
    'ticketcreate.defaultContext': 'Nuevo ticket: {title}.',
    'ticketcreate.defaultRequirement': '- Describe los requisitos verificables para cerrar la brecha.',
    'ticketcreate.defaultArchitecture': '- Describe los repositorios, dominios y capas afectadas en {domain}.',
    'ticketcreate.dryRun': '[ticket:new] dry-run: el siguiente id disponible es {id}. No se escribió nada.',
    'ticketcreate.created': '[ticket:new] Ticket {id} creado: {ticket}',
    'ticketcreate.issueCreated': '[ticket:new] Issue #{issue} creado ({url}).',
    'ticketcreate.localOnly': '[ticket:new] Advertencia: el ticket se creó localmente sin issue de GitHub (--no-publish).',

    'ticket.hotfix.impactNone': 'none (sin spec gobernante afectada).',
    'ticket.hotfix.defaultContext': 'Corrección urgente fuera del flujo SDD completo. El alcance debe mantenerse mínimo y verificable.',
    'ticket.hotfix.emergencyTitle': 'Hotfix de emergencia: {title}.',
    'ticket.hotfix.impactDeclared': 'Impacto declarado en especificaciones: {impact}',
    'ticket.hotfix.requirementCommit': '- Registrar el cambio con commit `fix({module}): {title}`.',
    'ticket.hotfix.requirementBranch': '- Trabajar en la rama `{branch}` del repositorio `{repo}`.',
    'ticket.hotfix.requirementQuality': '- Validar el cambio con los quality gates del sidecar (typecheck/build/tests).',
    'ticket.hotfix.requirementImpact': '- Impacto en especificaciones: {impact}',
    'ticket.hotfix.requirementAmend': '- Si el cambio altera una spec existente, incluir la enmienda en el mismo PR.',
    'ticket.hotfix.architectureDomain': '- Dominio: `{domain}`.',
    'ticket.hotfix.architectureRepo': '- Repositorio: `{repo}`.',
    'ticket.hotfix.architectureBranch': '- Rama: `{branch}`.',
    'ticket.hotfix.architectureScope': '- Alcance limitado al hotfix; cualquier extensión requiere ticket adicional.',
    'ticket.normalize.noDescription': '(Sin descripción proporcionada en el issue.)',
    'ticket.normalize.autoNote': '> _Ticket normalizado automáticamente por brain-corp. Pendiente de refinamiento por el Arquitecto Analista._',
    'ticket.normalize.reqAnalysis': '- Completar el análisis funcional del requerimiento descrito en el contexto.',
    'ticket.normalize.reqContracts': '- Definir los contratos de datos, endpoints, queries o mutaciones afectados en `{domain}`.',
    'ticket.normalize.reqValidations': '- Especificar validaciones, manejo de errores y criterios de aceptación verificables.',
    'ticket.normalize.reqMigrations': '- Identificar migraciones, compatibilidad y datos existentes que deban preservarse.',
    'ticket.normalize.archRepo': '- Repositorio objetivo: `{domain}`.',
    'ticket.normalize.archLayers': '- Capas afectadas: {layers}',
    'ticket.normalize.archDependencies': '- Revisar dependencias con otros sidecars y el impacto en aislamiento, datos y sincronización.',

    'pr.help': `brain-corp pr

Uso:
  brain pr <TICK-XXX> [opciones]

Opciones:
  --ticket <id>        ID del ticket (también se acepta como primer argumento).
  --repo <id>          Repositorio base (obligatorio si target_domain es "shared").
  --base <branch>      Rama base (por defecto: baseBranch del repositorio, origin/HEAD o main).
  --title <title>      Título del PR (por defecto: "<TICK>: <título del ticket>").
  --summary <text>     Resumen insertado en la plantilla del PR.
  --spec-impact <text> Sección de impacto en specs (por defecto: none).
  --body-file <file>   Usa un cuerpo de PR personalizado en vez de la plantilla.
  --lang <en|es>       Idioma de la plantilla (por defecto: idioma del workspace).
  --draft              Crea el PR como borrador.
  --dry-run            Imprime el cuerpo renderizado y el comando gh sin crear el PR.
  --no-gate            Omite el gate automático de contract-guard.
  --json               Imprime el resultado en JSON.
  --help               Muestra esta ayuda.

El comando no ejecuta commit ni push. La rama debe existir ya en el remoto.
Preflight: falla si la rama actual es igual a la base, si la rama o la base no están publicadas en origin, o si falta origin; avisa si hay cambios sin commit.
Contract gate: ejecuta contract-guard contra --base y bloquea el PR ante hallazgos de severidad alta cuando el repositorio destino participa en una relación provider/client.`,
    'pr.missingValue': 'Falta el valor para {option}',
    'pr.unknownOption': 'Opción desconocida: {option}',
    'pr.ticketRequired': 'Falta el ticket. Uso: brain pr TICK-XXX.',
    'pr.ticketNotFound': 'No se encontró el ticket {ticket} en .agents/tickets/.',
    'pr.ticketAmbiguous': 'El ticket {ticket} es ambiguo; coincide con varios archivos.',
    'pr.repoRequired': 'No hay repositorio registrado para el dominio "{domain}". Usa --repo <id>.',
    'pr.templateMissing': 'Falta la plantilla de PR: {file}',
    'pr.bodyFileMissing': 'No existe el archivo de cuerpo: {file}',
    'pr.dryRun': '[pr] Dry run: {title} ({repo} -> {base})',
    'pr.created': '[pr] Pull request creado: {url}',
    'pr.createFailed': 'No se pudo crear el pull request: {error}',
    'pr.preflightNoGit': 'No se pudo inspeccionar git en {path}: {error}',
    'pr.preflightDetached': 'HEAD está separado (detached) en {path}. Cambia a una rama de feature antes de abrir el PR.',
    'pr.preflightSameBranch': 'La rama actual "{branch}" es la misma que la rama base "{base}". Crea una rama de feature, haz commit y push antes de abrir el PR.',
    'pr.preflightDirty': 'Hay {count} cambio(s) sin commit en {path}. El PR usará la rama publicada; los cambios locales no se incluirán. Haz commit o stash si pertenecen a esta entrega.',
    'pr.preflightNoOrigin': 'El repositorio {path} no tiene remoto "origin". Añádelo y publica la rama antes de abrir el PR.',
    'pr.preflightBaseMissing': 'La rama base "{base}" no existe en origin. Elige una base existente con --base <branch>.',
    'pr.preflightBranchMissing': 'La rama "{branch}" no está publicada en origin. Publícala primero con: git push -u origin {branch}',

    'gate.disabled': '[gate] Contract gate desactivado con --no-gate.',
    'gate.skipNoRelationship': '[gate] Contract gate omitido: el repositorio no participa en una relación provider/client.',
    'gate.skipNoBuild': '[gate] Contract gate omitido: no se encontró el build de auditorías en dist/. Ejecuta "npm run build".',
    'gate.ok': '[gate] contract-guard OK contra {base} ({findings} hallazgo(s)).',
    'gate.blocked': '[gate] contract-guard bloqueó la operación con {count} hallazgo(s) de severidad alta contra {base}:',
    'gate.finding': '  - [{severity}] {repo}{file}: {message}',
    'gate.hint': '[gate] Resuelve el cambio de contrato o continúa con --no-gate.',

    'complete.missingValue': 'Falta el valor para {option}',
    'complete.unknownArg': 'Argumento no reconocido: {arg}',
    'complete.ticketRequired': 'Debes indicar un ticket. Uso: brain complete TICK-014 [PR]',
    'complete.notFound': 'No se encontró el ticket {ticket} en .agents/tickets/.',
    'complete.ambiguous': 'El ticket {ticket} es ambiguo; coincide con varios archivos:\n  - {paths}',
    'complete.done': '[complete-ticket] {ticket} marcado como done -> {path}',
    'complete.prRegistered': '[complete-ticket] PR registrado: {pr}',
    'complete.issueClosed': '[complete-ticket] Issue #{issue} cerrado en GitHub.',
    'complete.issueCloseError': '[complete-ticket] No se pudo cerrar el issue #{issue}: {error}',
    'complete.issueCloseSkipped': '[complete-ticket] Cierre de issue omitido: {reason}',
    'complete.activeCleared': '[complete-ticket] Estado activo limpiado: {file}',
    'complete.reasonNoIssue': 'El ticket no tiene github_issue.',
    'complete.reasonSkipClose': 'Cierre omitido con --skip-close.',
    'complete.reasonDryRun': 'dry-run: no se ejecutó gh issue close.',
    'complete.reasonAlreadyClosed': 'El issue ya estaba cerrado.',

    'normalize.unknownArg': 'Argumento no reconocido: {arg}',
    'normalize.none': '[normalize-ticket] No hay tickets con status "needs_formatting".',
    'normalize.pending': '[normalize-ticket] {count} ticket(s) pendiente(s):\n',
    'normalize.issue': 'issue',
    'normalize.noIssue': 'sin issue',
    'normalize.title': 'título',
    'normalize.noTitle': '(sin título)',
    'normalize.domain': 'domain inferido',
    'normalize.preview': 'preview',
    'normalize.noIssueNumber': 'No se pudo determinar el número de issue para {file}',
    'normalize.issueUpdated': '[normalize-ticket] Issue #{issue} actualizado desde {file}.',
    'normalize.normalized': '[normalize-ticket] {file} -> {domain}{suffix}',
    'normalize.issueSuffix': ' (issue #{issue} actualizado)',
    'normalize.itemError': '[normalize-ticket] {file}: error -> {error}',
    'normalize.summary': '[normalize-ticket] Resumen: {normalized} normalizados, {failed} con error.',
    'normalize.sharedImpact': 'contratos compartidos entre sidecars, mapeo de datos y posibles integraciones.',
    'normalize.repoImpact': 'repositorio `{repo}`.',
    'normalize.repoImpactDetail': 'repositorio `{repo}`{role}{stack}.',

    'sync.configMissing': '[sync-github] No existe .brainrc.json. Ejecuta "brain init". Se usarán flags/variables globales si están presentes.',
    'sync.badConfig': '.brainrc.json no es JSON válido: {error}',
    'sync.missingValue': 'Falta el valor para {option}',
    'sync.unknownArg': 'Argumento no reconocido: {arg}',
    'sync.ghMissing': 'No se encontró el CLI de GitHub (gh). Instálalo desde https://cli.github.com/ y ejecuta "gh auth login".',
    'sync.ghSession': 'El CLI de GitHub no tiene una sesión activa. Ejecuta "gh auth login".',
    'sync.sanitySkipped': '[sync-github] Sanity check omitido por configuración explícita.',
    'sync.sanityWarn': '[sync-github] Sanity WARN: {warning}',
    'sync.sanityBlocked': 'El sanity check bloqueó la sincronización con {count} error(es):\n{details}\nCorrige los tickets o ejecuta con --skip-sanity.',
    'sync.sanityOk': '[sync-github] Sanity check OK: {count} ticket(s) de backlog listos para sync.',
    'sync.ticketsDirMissing': 'No existe el directorio de tickets: {dir}',
    'sync.labelError': '[sync-github] No se pudo asegurar la etiqueta "{label}": {error}',
    'sync.projectOwnerMissing': '[sync-github] Se solicitó añadir al Project, pero no se pudo determinar el propietario. Usa --owner o GITHUB_PROJECT_OWNER.',
    'sync.projectAdded': '[sync-github] Issue añadido al Project {project}.',
    'sync.projectAddError': '[sync-github] No se pudo añadir el issue al Project: {error}',
    'sync.frontmatterUnclosed': 'Frontmatter YAML sin cierre en {file}',
    'sync.projectConfigured': '[sync-github] Project configurado: #{project} (owner: {owner}).',
    'sync.ownerUnknown': 'desconocido',
    'sync.noTickets': '[sync-github] No hay tickets en backlog/. Nada que sincronizar.',
    'sync.remoteCollision': '[sync-github] {file}: el id {id} ya lo usa el/los issue(s) {issues} de GitHub; se omite para evitar colisión. Crea tickets nuevos con "brain ticket:new" o renumera este.',
    'sync.alreadyHasIssue': '[sync-github] {file}: ya tiene issue #{issue}, se omite.',
    'sync.issueNumberError': 'No se pudo extraer el número de issue de la salida de gh: {output}',
    'sync.issueCreated': '[sync-github] {file}: issue #{issue} creado ({url}).',
    'sync.issueCreateError': '[sync-github] {file}: error al crear el issue -> {error}',
    'sync.summary': '[sync-github] Resumen: {created} creados, {skipped} omitidos, {failed} con error.',

    'setup.help': `brain-corp setup-wizard

Uso:
  brain setup [opciones]

Opciones:
  --manual   Omite la API de GitHub y registra repositorios por URL o ruta local.
  --force    Vuelve a preguntar aunque ya existan sidecars configurados.
  --help     Muestra esta ayuda.

Flujo:
  1. Consulta todos los repositorios accesibles (personales y de organizaciones) con:
     gh api --paginate user/repos?per_page=100 --jq "<campos>"
  2. Si hay muchos repositorios, permite filtrar por organización.
  3. Muestra un menú multi-select: flechas para moverte, espacio para marcar
     y Enter para confirmar.
  4. Permite asignar rol (provider | client | standalone) a cada seleccionado.
  5. Genera config/system-map.json con rutas sidecars/<nombre-repo>.
  6. Ofrece clonar con "gh repo clone <owner/repo> <ruta>".
  Si gh no está autenticado o falla, el wizard continúa en modo manual.`,
    'setup.unknownArg': 'Argumento no reconocido: {arg}',
    'setup.rolePrompt': 'Rol del sidecar',
    'setup.roleProvider': 'provider (provee datos/API a otros sidecars)',
    'setup.roleClient': 'client (consume datos/API de un provider)',
    'setup.roleStandalone': 'standalone (opera de forma autónoma)',
    'setup.roleHeading': 'Rol del sidecar:',
    'setup.selectOption': 'Selecciona una opción',
    'setup.roleFallback': '  Opción no reconocida; se usará "standalone".',
    'setup.rangeOutOfList': 'Rango fuera de la lista: {part}',
    'setup.invalidSelection': 'Selección inválida: {part}',
    'setup.githubReposHeading': 'Repositorios disponibles en GitHub:',
    'setup.private': 'privado',
    'setup.public': 'público',
    'setup.selectReposPrompt': 'Selecciona repositorios ({count} disponibles)',
    'setup.manualSelectionPrompt': 'Selecciona repositorios por número (ej. 1,3-5), "todos", "ninguno" o "manual"',
    'setup.filterOwnersPrompt': '{repos} repositorios de {owners} organizaciones. Filtra por organización',
    'setup.ownersHeading': 'Organizaciones encontradas:',
    'setup.allOwners': 'Todas',
    'setup.filterOwnersInput': 'Filtra por organización (número o vacío para todas)',
    'setup.conflict': '  Conflicto de nombre: {name} ya está representado por {existing}. Se omite para mantener sidecars/{id}.',
    'setup.assigned': '  Asignado: {id} ({role}) -> {path}',
    'setup.manualHeading': 'Registro manual: usa una URL de GitHub (https://github.com/owner/repo o git@github.com:owner/repo.git) o una ruta local existente.',
    'setup.manualInputPrompt': 'URL de GitHub o ruta local (vacío para terminar)',
    'setup.registered': '  Registrado: {id} ({role}) -> {path}',
    'setup.manualMode': 'Modo manual activado (--manual).',
    'setup.queryingGithub': 'Consultando todos los repositorios accesibles con GitHub CLI...',
    'setup.githubQueryError': '[setup-wizard] No se pudo consultar GitHub: {error}',
    'setup.continueManual': 'Se continúa con el registro manual por URL o ruta local.',
    'setup.githubNoRepos': 'GitHub no devolvió repositorios para esta cuenta.',
    'setup.addManualPrompt': '¿Añadir también algún repositorio por URL o ruta local?',
    'setup.ghUnavailableClone': '[setup-wizard] gh no está disponible o no tiene sesión activa; se omite el clonado automático.',
    'setup.reposWithoutLocal': 'Repositorios seleccionados sin copia local:',
    'setup.clonePrompt': '¿Clonarlos ahora con "gh repo clone"?',
    'setup.cloning': 'Clonando {repo} en {path}...',
    'setup.cloneExists': '  Ya existía localmente; se omite.',
    'setup.cloneOk': '  Clonado correctamente.',
    'setup.cloneError': '  No se pudo clonar: {error}',
    'setup.noSidecars': 'No hay sidecars registrados en config/system-map.json.',
    'setup.registeredHeading': 'Sidecars registrados:',
    'setup.roleLabel': 'Rol',
    'setup.pathLabel': 'Ruta',
    'setup.originLabel': 'Origen',
    'setup.readlineRequired': 'runSetupWizard requiere una interfaz readline activa.',
    'setup.onboardingTitle': '=== brain-corp · Onboarding de sidecars ===',
    'setup.assetsDeployed': '[setup-wizard] Assets base desplegados: {count} archivo(s) nuevos en .agents/, .brain/templates/ y comandos.',
    'setup.alreadyConfigured': 'Ya hay sidecars configurados en config/system-map.json.',
    'setup.addSidecarsPrompt': '¿Registrar sidecars adicionales?',
    'setup.registerPrompt': '¿Deseas registrar repositorios/sidecars en este workspace?',
    'setup.workspaceNoSidecars': 'Workspace inicializado sin sidecars. Podrás registrarlos luego con "brain setup".',
    'setup.replacePrompt': 'La configuración actual parece no corresponder a este workspace. ¿Reemplazar la lista de sidecars?',
    'setup.nextStep': 'Siguiente paso: "brain init".',

    'syncpull.unknownArg': 'Argumento no reconocido: {arg}',
    'syncpull.badConfig': '.brainrc.json no es JSON válido: {error}',
    'syncpull.ghSession': 'El CLI de GitHub no tiene una sesión activa. Ejecuta "gh auth login".',
    'syncpull.updated': '[sync-pull] #{issue}: actualizado a "{status}" -> {path}',
    'syncpull.newTicket': '[sync-pull] #{issue}: nuevo ticket "{status}"{suffix} -> {path}',
    'syncpull.newTicketSuffix': ' (needs_formatting)',
    'syncpull.error': '[sync-pull] #{issue}: error -> {error}',
    'syncpull.duplicateIssue': '[sync-pull] #{issue}: github_issue duplicado en {file}; ya lo usa {existing}. Gana el primer ticket.',
    'repair.normalized': '[repair] id {from} -> {to} en {file}',
    'repair.renamed': '[repair] archivo {from} -> {to}',
    'repair.error': '[repair] advertencia: {error}',
    'syncpull.summary': '[sync-pull] Resumen: {created} creados, {updated} actualizados, {unchanged} sin cambios, {failed} con error ({issues} issues en GitHub).',

    'sanity.reportWritten': '[sanity-check] Reporte escrito en {path}',
    'sanity.tickets': '[sanity-check] Tickets: {tickets} (backlog: {backlog})',
    'sanity.warn': '[sanity-check] WARN  {warning}',
    'sanity.error': '[sanity-check] ERROR {error}',
    'sanity.ready': 'READY FOR SYNC',
    'sanity.blocked': 'BLOCKED',
    'sanity.summary': '[sanity-check] {status} — {errors} errores, {warnings} advertencias.',

    'watch.unknownArg': '[watch-github] Argumento no reconocido: {arg}',
    'watch.invalidInterval': '[watch-github] El intervalo debe ser un número positivo de segundos.',

    'reset.help': `brain-corp reset

Uso:
  brain reset --repo <id> [--root <dir>]
  brain reset --all [--root <dir>]

Opciones:
  --repo <id>    Vacía el estado activo (.brain/active.json) de un repositorio.
  --all          Vacía el estado activo en todos los repositorios registrados.
  --root <dir>   Raíz del workspace (por defecto, el directorio actual).
  --json         Imprime el resultado en JSON.
  --help         Muestra esta ayuda.`,
    'reset.missingValue': 'Falta el valor para {option}',
    'reset.unknownOption': 'Opción desconocida: {option}',
    'reset.needTarget': 'Indica --repo <id> o --all.',
    'reset.unknownRepo': 'Ningún repositorio registrado coincide con "{repo}".',
    'reset.removed': '[reset] Estado activo limpiado: {file}',
    'reset.notFound': '[reset] Sin estado activo en {file}',
    'reset.summary': '[reset] Resumen: {removed} limpiados, {missing} sin estado activo.',

    'prompts.cancelled': 'cancelado',
    'prompts.selected': '{count} seleccionado(s)',
    'prompts.none': 'sin selección',
    'prompts.yes': 'Sí',
    'prompts.no': 'No',
    'prompts.yesNoSuffix': '({yes}/{no})',
    'prompts.helpMultiple': '  ↑/↓ mover · espacio marcar/desmarcar · Enter confirmar · a todos · q cancelar',
    'prompts.helpSingle': '  ↑/↓ mover · Enter seleccionar · q cancelar',

    'agents.help': `brain-corp agents:sync

Uso:
  brain agents:sync [opciones]

Opciones:
  --root <dir>     Workspace destino (por defecto, el directorio actual).
  --agent <id>     Motor destino: {agents}.
  --overwrite      Sobrescribe assets existentes del workspace.
  --json           Imprime el resultado en JSON.
  --help           Muestra esta ayuda.

Sin --agent, usa defaultAgent de .brainrc.json (o "{default}").
Re-despliega prompts, skills, plantillas SDD, constitución central y comandos del motor sin abrir sesión.`,
    'agents.missingValue': 'Falta el valor para {option}',
    'agents.unknownOption': 'Opción desconocida: {option}',
    'agents.badConfig': 'No se pudo leer {file}: {error}',
    'agents.missingWorkspace': 'No existe el workspace: {root}',
    'agents.engine': '[sync-agents] Motor: {agent} · workspace: {root}',
    'agents.summary': '[sync-agents] {created} archivo(s) nuevos, {skipped} ya existentes.',
    'agents.upgradeRecommended': '[sync-agents] Los assets del workspace se desplegaron con v{previous} y el motor es v{current}. Ejecuta "brain upgrade" para refrescar assets y packs instalados.',

    'power.help': `brain-corp power

Uso:
  brain power add <pack> [opciones]
  brain power list [opciones]
  brain power status [opciones]

Comandos:
  add     Instala un pack de superpoderes (copy-if-absent).
  list    Lista los packs de superpoderes disponibles.
  status  Muestra packs instalados, versiones y archivos faltantes/desviados.

Opciones:
  --root <dir>   Raíz del workspace (por defecto, el directorio actual).
  --overwrite    Sobrescribe archivos existentes (por defecto: conserva las personalizaciones).
  --json         Imprime salida estructurada.
  --help         Muestra esta ayuda.`,
    'power.unknownCommand': 'Comando power desconocido: {name}. Usa: {commands}.',
    'power.missingPack': 'Falta el pack. Uso: brain power add <pack>.',
    'power.unknownOption': 'Opción desconocida: {option}',
    'power.missingValue': 'Falta el valor para {option}',
    'power.missingWorkspace': 'No existe el workspace: {root}',
    'power.listHeader': 'Packs de superpoderes disponibles:',
    'power.listEmpty': 'No hay packs de superpoderes disponibles.',
    'power.installed': '[power] {name} v{version} instalado ({created} archivo(s) nuevos, {skipped} conservados).',
    'power.configUpdated': '[power] Configuración actualizada: {file}',
    'power.syncHint': '[power] Ejecuta "brain agents:sync" para desplegar los subagentes de solo lectura (provider-auditor, client-auditor).',
    'power.statusHeader': 'Estado de los packs de superpoderes:',
    'power.statusEmpty': 'No hay packs de superpoderes instalados. Ejecuta "brain power list" para ver los disponibles.',
    'power.statusInstalled': 'instalado {installed} · empaquetado {bundled}',
    'power.statusUnavailable': 'no disponible',
    'power.statusCurrent': 'al día',
    'power.statusOutdated': 'desactualizado',
    'power.statusMissingPack': 'pack no incluido en el motor',
    'power.statusFilesMissing': '{count} archivo(s) faltante(s)',
    'power.statusFilesDrifted': '{count} archivo(s) desviado(s)',
    'power.statusNotInstalled': '[power] No instalados: {packs}',
    'power.statusUpgradeHint': '[power] Ejecuta "brain upgrade" para refrescar packs y assets desactualizados.',

    'upgrade.help': `brain-corp upgrade (motor v{engine})

Uso:
  brain upgrade [opciones]

Refresca los assets gestionados por el motor y cada pack de superpoderes instalado
usando un manifiesto de hashes (.brain/managed.json). Los archivos que personalizaste
nunca se sobrescriben: se reportan como conflicto y la versión entrante se escribe
junto a ellos como "<archivo>.new".

Opciones:
  --root <dir>   Raíz del workspace (por defecto, el directorio actual).
  --agent <id>   Motor destino (por defecto, defaultAgent de .brainrc.json o "{default}").
  --force        Sobrescribe todo archivo gestionado, incluidas las personalizaciones.
  --check        Reporta versión de motor/assets y estado de packs sin escribir.
  --json         Imprime salida estructurada.
  --help         Muestra esta ayuda.`,
    'upgrade.missingValue': 'Falta el valor para {option}',
    'upgrade.unknownOption': 'Opción desconocida: {option}',
    'upgrade.missingWorkspace': 'No existe el workspace: {root}',
    'upgrade.packFailed': 'No se pudo refrescar el poder "{pack}": {error}',
    'upgrade.engine': '[upgrade] Motor v{current} (el workspace se sincronizó antes con v{previous}).',
    'upgrade.packs': '[upgrade] Refrescando {count} pack(s) de superpoderes instalado(s).',
    'upgrade.summary': '[upgrade] {updated} archivo(s) actualizado(s), {unchanged} ya al día, {conflicts} conflicto(s).',
    'upgrade.conflict': '[upgrade] Conflicto: {file} estaba personalizado y se conservó; la versión entrante se escribió en {copy}.',
    'upgrade.neverSynced': 'nunca',
    'upgrade.checkEngine': '[upgrade] Motor: v{engine}',
    'upgrade.checkAssets': '[upgrade] Assets del workspace sincronizados por última vez con: v{assets}',
    'upgrade.checkStale': '[upgrade] Estado: se recomienda actualizar. Ejecuta "brain upgrade".',
    'upgrade.checkCurrent': '[upgrade] Estado: al día.',

  }
}

function format(template, params = {}) {
  return String(template).replace(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}|\{\s*([A-Za-z0-9_.-]+)\s*\}/g, (match, a, b) => {
    const key = a || b
    return Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match
  })
}

function createTranslator(language = DEFAULT_LANGUAGE) {
  const lang = MESSAGES[language] ? language : DEFAULT_LANGUAGE
  const table = MESSAGES[lang]

  return function t(key, params = {}) {
    const template = table[key] !== undefined ? table[key] : MESSAGES[DEFAULT_LANGUAGE][key]
    return template === undefined ? key : format(template, params)
  }
}

function t(key, params = {}, language = resolveLanguage()) {
  return createTranslator(language)(key, params)
}

module.exports = {
  MESSAGES,
  createTranslator,
  format,
  resolveLanguage,
  t
}
