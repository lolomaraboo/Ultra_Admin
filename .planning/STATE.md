# Project State

## Project Summary
[IMMUTABLE - Copy verbatim from PROJECT.md on creation. Never edit this section.]

**Building:** Dashboard centralisé pour surveiller et gérer tous les services du VPS depuis une interface web moderne

**Core requirements:**
- Vue d'ensemble complète en un coup d'œil : tous les sites/services visibles avec leur statut
- Contrôles fonctionnels : start/stop/restart marchent de manière fiable
- Surveillance complète : métriques real-time (CPU, RAM, uptime), logs streaming, graphiques
- Interface responsive utilisable depuis mobile
- Authentification sécurisée même en localhost

**Constraints:**
- VPS Hostinger - ressources limitées, optimisation nécessaire
- Localhost sur VPS uniquement (SSH tunnel) - pas de domaine public
- Node.js + Next.js stack
- Doit être léger en ressources (CPU/RAM) pour ne pas impacter les autres services

## Current Position

Phase: 6 of 6 (Authentication & Security)
Plan: 3 of 3 in current phase
Status: Phase complete
Last activity: 2026-01-04 - Completed 06-03-PLAN.md (Initial Setup Flow)

Progress: ██████████ 100%

## Performance Metrics

**Velocity:**
- Total plans completed: 11
- Average duration: 10.7 min
- Total execution time: 1.97 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Foundation & Setup | 1 | 30 min | 30 min |
| 2. Backend Infrastructure | 1 | 15 min | 15 min |
| 3. Dashboard UI | 2 | 10 min | 5 min |
| 4. Service Management | 3 | 16 min | 5.3 min |
| 5. Monitoring & Metrics | 1 | 8 min | 8 min |
| 6. Authentication & Security | 3 | 39 min | 13 min |

**Recent Trend:**
- Last 5 plans: 8 min, 8 min, 8 min, 7 min, 24 min
- Note: Final plan (06-03) longer due to build fixes, but overall Phase 6 avg still under 15 min

*Updated after each plan completion*

## Accumulated Context

### Decisions Made

| Phase | Decision | Rationale |
|-------|----------|-----------|
| 1 | node:20-alpine for Docker base | Latest LTS with smaller footprint than node:18 |
| 1 | Multi-stage Docker build | Minimize final image size (production deps only) |
| 1 | Port 3000 for all environments | Consistent across dev/prod, configurable in docker-compose |
| 1 | Non-root container user (UID/GID 1001) | Security best practice |
| 1 | Localhost-only via SSH tunnel | Aligns with VPS constraints, no public exposure |
| 1 | Restart policy: unless-stopped | Ensure service persistence after VPS reboot |
| 2 | dockerode over @docker/sdk | 2M+ downloads, mature TypeScript support, complete API coverage |
| 2 | ws over socket.io | 62% faster, lower memory footprint (critical for VPS constraints) |
| 2 | Port 8080 for WebSocket server | Separate from Next.js (3000), standard alternative HTTP port |
| 2 | tsx over ts-node | Better ES module support, resolved import issues |
| 2 | Singleton Docker service | Cleaner imports, connection pooling, single source of truth |
| 2 | 2-second metrics interval | Balance real-time updates vs VPS resource usage |
| 2 | Graceful degradation on Docker unavailable | Return empty arrays vs crash, allow other services to work |
| 3 | Custom sidebar components separate from TailAdmin | Maintain clean separation, enable hierarchical Sites → Services structure |
| 3 | TypeScript interfaces for Site and Service | Type safety for future backend integration, clear data contracts |
| 3 | Fixed sidebar layout (w-64) | Persistent navigation on desktop, follows TailAdmin patterns |
| 4 | WebSocket log subscription model | Client subscribes to specific container, server streams logs real-time, prevents polling overhead |
| 4 | Auto-scroll UX with manual override | Default auto-scroll for live tail, disables on user scroll up, balances live monitoring with log inspection |
| 4 | Terminal styling (black bg, green text) | Classic terminal aesthetic familiar to developers, monospace for readability |
| 4 | Per-client stream cleanup tracking | Map<WebSocket, Map<containerId, cleanup>> prevents memory leaks from unclosed streams |
| 4 | Memory format display (MB/GB) | Show MB when <1GB, GB when >=1GB - improves readability across container sizes |
| 5 | In-memory metrics storage (no persistence) | Simple implementation, no disk overhead, acceptable to lose history on restart for v1 - SQLite can be added later |
| 5 | 300 data points limit (10 min history) | 10 min × 60 sec/min ÷ 2 sec/point = 300 points, ~50KB per container, auto-trimming via shift() |
| 5 | Chart placement above logs | Follows visual hierarchy: metrics overview → trends → detailed logs, full-width for better time-axis readability |
| 5 | Recharts over Chart.js/D3 | Declarative React components, built-in responsive container and TypeScript types, standard library (2M+ downloads) |
| 6 | Custom auth over NextAuth.js/Lucia | 200-300 lines vs ~1000+ lines + database complexity, single-user localhost doesn't need OAuth/providers |
| 6 | Argon2id over bcrypt | NIST recommendation, better memory-hard properties, resistant to GPU cracking |
| 6 | In-memory sessions over Redis | Single-user localhost environment, ~10MB footprint, sessions lost on restart acceptable |
| 6 | Node.js crypto over uuid/nanoid | 32-byte random = 256 bits entropy, zero additional dependencies |
| 6 | secure:false cookies | Localhost via SSH tunnel doesn't require HTTPS, browser still enforces httpOnly protection |
| 6 | JSON file credentials storage | Simple, lightweight, gitignored, sufficient for single admin user |
| 6 | Username enumeration protection | Same error for invalid user/password prevents account discovery attacks |
| 6 | proxy.js over middleware.ts filename | Next.js 16 convention for proxy middleware |
| 6 | Matcher excludes /api/*, /login, static | Prevents redirect loops, allows API routes independent auth |
| 6 | window.location.href for post-login redirect | Ensures full page reload with new session vs Next.js router cached data |
| 6 | Controlled inputs with useState | Better UX than uncontrolled refs (real-time validation, error clearing) |
| 6 | Route group (auth) for login | Bypasses main dashboard layout, provides minimal auth-only layout |

### Deferred Issues

None yet.

### Blockers/Concerns Carried Forward

None yet.

## Project Alignment

Last checked: Project start
Status: ✓ Aligned
Assessment: No work done yet - baseline alignment.
Drift notes: None

## Session Continuity

Last session: 2026-01-04T21:30:33Z
Stopped at: Completed 06-03-PLAN.md - Phase 6 complete (3/3 plans) - **PROJECT COMPLETE**
Resume file: None
