# Ultra Admin

## Current State (Updated: 2026-01-04)

**Shipped:** v1.0 MVP (2026-01-04)
**Status:** Production-ready (pending VPS deployment)
**Access:** Localhost via SSH tunnel (port 3000)
**Codebase:** 11,616 lines TypeScript/JavaScript, Next.js 16 + React 19 + Tailwind V4, Docker deployment

**What works:**
- Complete Docker container management dashboard with real-time monitoring
- Secure authentication (Argon2id, session management, first-run setup)
- Container controls (start/stop/restart) with WebSocket feedback
- Live metrics (CPU/RAM) and historical charts (10-minute trends)
- Real-time log streaming with auto-scroll
- Responsive dark theme UI (desktop + mobile)

**Next deployment steps:**
1. Deploy to VPS Hostinger via Docker Compose
2. Configure SSH tunnel for secure access
3. Test with production containers
4. Gather usage feedback

## Next Milestone Goals

**Vision:** Based on user feedback from v1.0 deployment, potential v1.1 enhancements could include:

**Possible improvements:**
- Multi-container bulk operations (start/stop all in a site)
- Alerts/notifications for container failures or resource spikes
- Extended metrics retention (hourly/daily aggregates)
- systemd service detection and management (beyond Docker)
- Container resource limits configuration (CPU/RAM caps)
- Export logs and metrics (CSV/JSON)

**Will be defined after v1.0 deployment and user feedback.**

---

<details>
<summary>Original Vision (v1.0 - Archived for reference)</summary>

## Vision

Ultra Admin est un dashboard centralisé qui tourne sur le VPS et rassemble tous vos projets en un seul endroit. C'est votre centre de contrôle unique pour surveiller et gérer l'ensemble de votre infrastructure depuis une interface web moderne et intuitive.

Plutôt que de devoir SSH sur le VPS et taper des commandes comme `docker ps` ou `systemctl status`, vous ouvrez simplement Ultra Admin dans votre navigateur et vous voyez instantanément l'état de tous vos services. Vous pouvez voir ce qui tourne, ce qui est planté, redémarrer un service qui bug, consulter les logs en temps réel, surveiller les métriques de performance - tout depuis une seule interface élégante.

C'est aussi un outil de présentation professionnelle : un dashboard propre pour montrer ce qui tourne, avec un design moderne type Vercel/Railway qui fait sérieux.

L'objectif est d'en faire votre réflexe quotidien : le premier endroit où vous allez pour vérifier vos services, débugger un problème, ou simplement garder un œil sur votre infrastructure.

## Problem

Actuellement, gérer plusieurs projets sur le VPS nécessite de :
- SSH pour vérifier le statut de chaque service individuellement
- Exécuter des commandes Docker, systemd, ou consulter les processus manuellement
- Naviguer entre différents services sans vue d'ensemble
- Perdre du temps à identifier quel service est down ou a des problèmes
- Ne pas avoir de visibilité centralisée sur les métriques et les logs

Vous avez déjà plusieurs services actifs qui tournent sur le VPS (au moins un projet déjà déployé), et vous allez en créer d'autres. Chaque nouveau projet ajoute de la complexité à la gestion manuelle.

Il manque un point d'entrée unique, visuel et fonctionnel, qui donne une vue d'ensemble instantanée et permet d'agir rapidement sans ligne de commande.

## Success Criteria

Comment on saura qu'Ultra Admin marche bien :

- [ ] Vous l'utilisez tous les jours comme réflexe pour vérifier vos services
- [ ] Vous avez arrêté de SSH pour vérifier les statuts - tout passe par Ultra Admin
- [ ] Quand un service plante, vous trouvez et résolvez le problème plus vite grâce aux logs et métriques en direct
- [ ] Vous pouvez montrer vos projets facilement via le dashboard (présentation professionnelle)
- [ ] Vue d'ensemble complète en un coup d'œil : tous les sites/services visibles avec leur statut
- [ ] Contrôles fonctionnels : start/stop/restart marchent de manière fiable
- [ ] Interface responsive et utilisable depuis mobile (pour surveillance à distance)

## Scope

### Building

**Vue d'ensemble (priorité #1):**
- Dashboard principal avec vue hiérarchique : Sites → Services
- Statut en temps réel de tous les services (indicateurs visuels vert/rouge/jaune)
- Organisation par site/projet avec groupement logique
- Sidebar avec drill-down pour naviguer entre sites et services

**Surveillance complète:**
- Métriques en temps réel : CPU, RAM, uptime, réseau
- Logs en temps réel (tail -f) par service
- Historique des métriques et logs
- Graphiques temporels des performances

**Contrôles:**
- Actions start/stop/restart par service
- Bulk operations (actions sur plusieurs services simultanément)
- Configuration visible par service (ENV vars, ports, volumes, commande)

**Auto-détection intelligente:**
- Scan automatique du VPS pour détecter les services Docker
- Détection des services systemd, processus Node.js/Python
- Configuration manuelle possible pour ajuster/personnaliser

**Authentification:**
- Système de login pour protéger l'accès
- Sessions sécurisées

**Types de services supportés:**
- Containers Docker (images, docker-compose)
- Bases de données (PostgreSQL, etc.)
- Apps Node.js/Python (APIs, bots)
- Services système (nginx, reverse proxies)

**Interface moderne:**
- Design type Vercel/Railway (épuré, dark mode, cartes colorées)
- Sidebar pattern de DockMon (navigation hiérarchique sites/services)
- Composants UI réutilisables de vos projets existants
- Page de détails par service avec : statut + boutons de contrôle, logs stream, métriques actuelles, configuration

### Not Building

**v1 exclusions:**
- **Multi-VPS** : Un seul VPS (Hostinger) pour commencer, pas de gestion multi-serveurs
- Alertes push/notifications (Discord, Slack, email) - surveillance manuelle seulement
- Déploiement automatisé de nouveaux services depuis Ultra Admin
- Gestion des backups
- Gestion des secrets/credentials via l'interface
- Intégration CI/CD
- Monitoring réseau avancé (trafic entre services, firewall rules)

## Context

**Environnement actuel:**
- VPS Hostinger avec plusieurs services actifs
- Au moins un projet déjà déployé qui sera surveillé
- Futurs projets à créer ensemble qui utiliseront Ultra Admin
- Accès via localhost + SSH tunnel (pas d'exposition publique)

**Projets existants réutilisables:**
- Sidebar pattern de DockMon pour la navigation hiérarchique
- Composants UI et patterns de vos projets existants
- Stack technique similaire (Next.js/React)

**Projets open-source inspirants:**
- **DockMon** : WebSocket real-time, bulk operations, multi-host support, alerts
- **TailAdmin** : Next.js 16 + React 19 + Tailwind CSS V4, 500+ composants UI, MIT license
- **Pulse** : Monitoring unifié (Docker, Proxmox, K8s), Go + React, AI insights
- **Seagull** : UI simple one-click pour gérer Docker

**Architecture technique envisagée:**
- Frontend : TailAdmin comme base (Next.js 16 + Tailwind V4)
- Logic monitoring : Inspirée de DockMon (WebSocket real-time updates)
- Déploiement : Docker sur VPS Hostinger, accessible via SSH tunnel (localhost)

## Constraints

- **Hébergement** : VPS Hostinger - ressources limitées, optimisation nécessaire
- **Accès** : Localhost sur VPS uniquement (SSH tunnel) - pas de domaine public
- **Tech stack** : Node.js + Next.js (choix utilisateur)
- **Sécurité** : Authentification obligatoire même en localhost
- **Performance** : Doit être léger en ressources (CPU/RAM) pour ne pas impacter les autres services du VPS
- **Compatibilité** : Doit gérer Docker, systemd, et processus standalone

## Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Tech Stack Frontend | Next.js 16 + React 19 + Tailwind CSS V4 (TailAdmin base) | Stack moderne, composants réutilisables, correspond au choix utilisateur Node.js |
| Accès sécurisé | Localhost + SSH tunnel | Sécurité maximale, pas d'exposition internet, simple à setup |
| Organisation services | Hiérarchique (Site → Services) | Reflect la réalité multi-projets, navigation claire |
| Configuration services | Auto-détection + ajustements manuels | Best of both : gain de temps + flexibilité |
| Updates temps réel | WebSocket | Performance, pas de polling lourd, inspiré de DockMon |
| Scope v1 | Full dashboard (auth + logs + métriques) | Ambition élevée mais cohérente avec les objectifs utilisateur |

## Open Questions

À figurer pendant l'exécution :

- [ ] Format exact de la configuration des services (YAML, JSON, ou base de données ?)
- [ ] Stratégie de rétention des logs et métriques (combien de temps conserver ?)
- [ ] Mécanisme exact d'auto-détection Docker vs systemd vs processus
- [ ] Gestion des permissions : un seul admin ou plusieurs utilisateurs avec rôles différents ?
- [ ] Alerte visuelle dans l'interface si un service crash (notification in-app vs juste le statut rouge)
- [ ] Support Docker Compose : détecter les stacks ou juste les containers individuels ?
- [ ] Métriques historiques : stockage local (SQLite) ou in-memory avec limite temporelle ?

---
*Initialized: 2026-01-03*

</details>
