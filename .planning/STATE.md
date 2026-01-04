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

Phase: 2 of 6 (Backend Infrastructure)
Plan: 1 of 1 in current phase (02-01 complete)
Status: In progress
Last activity: 2026-01-04 - Completed 02-01-PLAN.md (Docker API + WebSocket)

Progress: ████████████░░ 33.3%

## Performance Metrics

**Velocity:**
- Total plans completed: 2
- Average duration: 22.5 min
- Total execution time: 0.75 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Foundation & Setup | 1 | 30 min | 30 min |
| 2. Backend Infrastructure | 1 | 15 min | 15 min |

**Recent Trend:**
- Last 5 plans: 30 min, 15 min
- Trend: Accelerating (50% faster on Phase 2)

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

Last session: 2026-01-04T08:59:56Z
Stopped at: Phase 2 complete (Backend Infrastructure) - Ready for Phase 3 (Dashboard UI)
Resume file: .planning/phases/03-dashboard-ui/.continue-here.md
