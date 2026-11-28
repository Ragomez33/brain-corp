---
name: ticket-ops
description: Crea, valida, normaliza y sincroniza tickets de brain-corp.
---

# Operaciones de tickets

- Crear y publicar: `brain ticket:new --title "..." --domain <sidecar|shared> --body-file <borrador.md>` (reserva el id en GitHub y crea el issue de inmediato).
- Emergencia: `brain hotfix ...` (publica el issue por defecto; usa `--no-publish` para dejarlo solo en local).
- Validar: `brain sanity --write --json`.
- Republicar backlog legacy: `brain sync`.
- Importar: `brain sync:pull`.
- Normalizar: `brain normalize --auto`.
- Cerrar: `brain complete TICK-XXX [PR]`.

Nunca asignes IDs `TICK-XXX` a mano ni llames a `gh issue create` directamente. El frontmatter lo genera el comando e incluye `id`, `title`, `author`, `target_domain`, `status`, `created_at`, `dependencies` y, tras publicarse, `github_issue`.
