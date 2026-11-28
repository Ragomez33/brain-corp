---
description: Analiza el ecosistema entre sidecars y genera un ticket en .agents/tickets/backlog/
agent: build
---

Actúa como el **Arquitecto Analista Principal de brain-corp** para el siguiente tema o módulo:

**Tema/módulo solicitado:** $ARGUMENTS

> Este comando es el generador de tickets y auditor de sidecars (`/cross-analyze`). No confundirlo con `/analyze`, que audita el spec drift de una feature SDD en `.brain/`.

Ejecuta este protocolo en orden. **Modo Orquestador Raíz:** trabaja siempre desde la raíz de brain-corp, resuelve las rutas de los sidecars desde `config/system-map.json` y no uses `cd`; cuando una herramienta necesite un subdirectorio, pásalo como `workdir`/`cwd`.

1. **Carga las directivas.** Lee íntegramente `.agents/prompts/analyst.md` y aplica su rol, conocimiento del entorno, protocolo de análisis y regla de formato de tickets. Esas directivas son obligatorias y prevalecen sobre cualquier suposición.

2. **Consulta el mapa del ecosistema.** Lee `config/system-map.json` y usa su topología, repositorios, dominios y relaciones como punto de partida. Si el tema no está cubierto por el mapa, indícalo y amplía la inspección al código real.

3. **Análisis paralelo (superpower opcional).** Lee `.brain/config.json`. Si `superpowers.parallelAnalysis` es `true` y hay subagentes aislados disponibles (`provider-auditor` / `client-auditor` en `.claude/agents/` o `.opencode/agent/`), delega un subagente de solo lectura por sidecar en lugar de inspeccionar todos los repositorios en esta ventana de contexto:
   - Subagente provider: audita la superficie de contrato del origen.
   - Subagente client: audita la superficie de consumo.
   - Recoge cada resumen estructurado (Sidecar / Evidence / Gaps / Risks) y sintetízalos tú mismo.
   Si la flag no existe o no hay subagentes disponibles, mantén el análisis secuencial del paso 4.

4. **Ejecuta el análisis en los sidecars.** Inspecciona el código de los sidecars registrados en `config/system-map.json` que correspondan al tema solicitado. Contrasta las capas relevantes según su stack: esquema de datos → contrato/API → consumo en el cliente. Busca específicamente:
   - Modelos o entidades sin endpoint, query, mutación o servicio expuesto.
   - Endpoints, queries o mutaciones sin implementación, validación o consumidor.
   - Campos, enums o tipos incoherentes entre esquema y contrato.
   - Vistas o servicios del cliente sin soporte real en el provider.
   - Vacíos de integración entre sidecars `provider` y `client`, incluidas diferencias de modelos, tipos y representación de datos.
   - Funcionalidad documentada o esperada sin implementación.
   Cita rutas de archivo y nombres reales de modelos/campos como evidencia.

5. **Evita duplicados.** Revisa `.agents/tickets/backlog/`, `.agents/tickets/in-analysis/`, `.agents/tickets/ready/` y `.agents/tickets/done/`. Si ya existe un ticket para el hallazgo, no crees otro: indícalo y, si procede, actualiza el existente.

6. **Crea el ticket con el CLI.** Redacta el cuerpo con las tres secciones obligatorias, en orden: `## Context / Finding`, `## Technical Requirements` y `## Architecture Impact` (literales canónicos fijos). Sigue las reglas de redacción: evidencia verificable, inglés técnico conciso, sin código de producto completo. Después ejecuta:

   ```bash
   brain ticket:new --title "..." --domain "<id-de-sidecar-registrado>|shared" --body-file <cuerpo-borrador.md> [--dependencies TICK-001,TICK-002]
   ```

   No inventes IDs ni escribas el frontmatter a mano. `brain ticket:new` lee los ids ya usados en local y en GitHub Issues, reserva un `TICK-XXX` libre de colisiones, escribe el ticket en `.agents/tickets/backlog/`, crea el issue de GitHub de inmediato y registra `github_issue`. Usa `--no-publish` solo si el usuario pide explícitamente trabajar sin conexión. Nunca llames a `gh issue create` directamente.

7. **Reporta.** Devuelve un resumen breve con: ruta del ticket creado, ID, título, `target_domain` y el hallazgo principal en 1–2 frases. Si el análisis arrojó varios problemas coherentes, crea tickets separados y declara sus `dependencies`.

Si el tema solicitado está vacío o es ambiguo, pregunta al usuario qué módulo/dominio analizar antes de generar el ticket.
