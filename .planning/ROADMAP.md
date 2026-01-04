# Roadmap: Ultra Admin

## Overview

Ultra Admin s'élabore en 6 phases progressives, partant d'une fondation Next.js solide pour aboutir à un dashboard complet de surveillance et contrôle des services VPS. Chaque phase construit sur la précédente : d'abord l'infrastructure (setup, backend, API), puis l'interface (dashboard, navigation), ensuite les fonctionnalités avancées (contrôles, monitoring), et enfin la sécurité (authentification). L'objectif est de livrer un outil utilisable dès la phase 4, puis d'enrichir avec monitoring détaillé et sécurité robuste.

## Domain Expertise

None

## Phases

- [x] **Phase 1: Foundation & Setup** - Initialiser Next.js + TailAdmin, structure projet, config Docker
- [x] **Phase 2: Backend Infrastructure** - API backend, WebSocket real-time, auto-détection services
- [x] **Phase 3: Dashboard UI** - Sidebar navigation, vue d'ensemble, organisation hiérarchique
- [x] **Phase 4: Service Management** - Contrôles start/stop/restart, bulk operations, détails service
- [x] **Phase 5: Monitoring & Metrics** - Métriques real-time, logs streaming, graphiques temporels
- [x] **Phase 6: Authentication & Security** - Système login, sessions sécurisées, protection routes

## Phase Details

### Phase 1: Foundation & Setup
**Goal**: Projet Next.js opérationnel avec TailAdmin intégré, structure de base, et configuration Docker pour déploiement sur VPS
**Depends on**: Nothing (first phase)
**Research**: Unlikely (project setup suivant patterns Next.js établis et documentation TailAdmin)
**Plans**: 1 plan (complete)
**Status**: ✅ Complete

Plans:
- [x] **01-01**: Initialize Next.js + TailAdmin, Docker config - 30 min (2026-01-04)

### Phase 2: Backend Infrastructure
**Goal**: API backend fonctionnelle capable de détecter et communiquer avec les services Docker/systemd via WebSocket
**Depends on**: Phase 1
**Research**: Complete (DISCOVERY.md created 2026-01-03)
**Research topics**: Docker API pour Node.js (dockerode vs @docker/sdk), bibliothèques WebSocket (socket.io vs ws vs native Next.js), mécanismes de détection services (Docker SDK, systemd via dbus ou exec), architecture temps réel
**Plans**: 1 plan (complete)
**Status**: ✅ Complete

Plans:
- [x] **02-01**: Docker API + WebSocket foundation - 15 min (2026-01-04)

### Phase 3: Dashboard UI
**Goal**: Interface dashboard avec sidebar navigation DockMon-style, vue d'ensemble des sites/services, organisation hiérarchique fonctionnelle
**Depends on**: Phase 2
**Research**: Unlikely (réutilisation patterns UI de DockMon/TailAdmin, composants existants)
**Plans**: 2 plans (complete)
**Status**: ✅ Complete

Plans:
- [x] **03-01**: Navigation & Layout Foundation - 4 min (2026-01-04)
- [x] **03-02**: Real-time Container Display (WebSocket + metrics) - 6 min (2026-01-04)

### Phase 4: Service Management
**Goal**: Contrôles opérationnels pour start/stop/restart de services, bulk operations, page de détails par service
**Depends on**: Phase 3
**Research**: Likely (contrôle de systèmes externes)
**Research topics**: API Docker pour container control (start/stop/restart/logs), contrôle systemd depuis Node.js (exec vs dbus), gestion erreurs opérations échouées, feedback temps réel des actions
**Plans**: 3 plans (complete)
**Status**: ✅ Complete

Plans:
- [x] **04-01**: Docker Control API (container start/stop/restart methods) - 2 min (2026-01-04)
- [x] **04-02**: Container Control UI (buttons, loading states, toast notifications) - 6 min (2026-01-04)
- [x] **04-03**: Service Detail & Log Streaming (detail pages, real-time logs) - 8 min (2026-01-04)

### Phase 5: Monitoring & Metrics
**Goal**: Système de monitoring complet avec métriques real-time (CPU/RAM/uptime), streaming logs, graphiques temporels
**Depends on**: Phase 4
**Research**: Likely (collecte et affichage données temps réel)
**Research topics**: Docker stats API pour métriques, implémentation log streaming (tail -f via WebSocket), stockage métriques historiques (in-memory vs SQLite), bibliothèques charting (recharts vs chart.js vs d3), optimisation performance streaming
**Plans**: 1 plan (complete)
**Status**: ✅ Complete

Plans:
- [x] **05-01**: Historical Metrics & Charting (time-series storage, recharts integration) - 8 min (2026-01-04)

### Phase 6: Authentication & Security
**Goal**: Système d'authentification sécurisé avec login, gestion sessions, protection routes même en localhost
**Depends on**: Phase 5
**Research**: Complete (DISCOVERY.md created 2026-01-04)
**Research topics**: Bibliothèque auth pour Next.js (NextAuth.js vs Lucia vs custom), stratégie sessions (JWT vs session cookies pour localhost), protection routes API et pages, best practices sécurité localhost, hash passwords (bcrypt vs argon2)
**Plans**: 3 plans (complete)
**Status**: ✅ Complete

**Discovery findings:**
- Custom lightweight implementation (vs NextAuth.js/Lucia) - minimal resource usage (~10-15MB)
- Session cookies with in-memory storage (vs JWT) - instant revocation, localhost-optimal
- Argon2id password hashing (vs bcrypt) - NIST-recommended, memory-hard
- Next.js 16 proxy.js middleware for route protection
- Total implementation: ~200-300 lines of code

Plans:
- [x] **06-01**: Backend Authentication (session management, argon2 hashing, login/logout API routes) - 8 min (2026-01-04)
- [x] **06-02**: Frontend & Route Protection (login UI, proxy middleware, session validation) - 7 min (2026-01-04)
- [x] **06-03**: Initial Setup Flow (first-time admin account creation UX) - 24 min (2026-01-04)

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Setup | 1/1 | Complete | 2026-01-04 |
| 2. Backend Infrastructure | 1/1 | Complete | 2026-01-04 |
| 3. Dashboard UI | 2/2 | Complete | 2026-01-04 |
| 4. Service Management | 3/3 | Complete | 2026-01-04 |
| 5. Monitoring & Metrics | 1/1 | Complete | 2026-01-04 |
| 6. Authentication & Security | 3/3 | Complete | 2026-01-04 |
