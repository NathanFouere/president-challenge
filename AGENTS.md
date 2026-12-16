# AGENTS.md

President Challenge : jeu de simulation politique/économique au XXᵉ siècle.
Monorepo pnpm : `packages/server` (AdonisJS 6 + Lucid/PostgreSQL), `packages/client` (Nuxt), `packages/shared` (DTO TypeScript partagés).

## Architecture

```mermaid
flowchart LR
  subgraph client["packages/client (Nuxt)"]
    UI["pages / components / store"] --> Repo["server/repository/modules"]
  end

  subgraph shared["packages/shared"]
    DTO["DTO interfaces<br/>(src/&lt;module&gt;/*-dto.ts)"]
  end

  subgraph server["packages/server (AdonisJS)"]
    direction TB
    subgraph module["app/&lt;module&gt;/ (law, budget, game, …)"]
      direction TB
      subgraph infra["infrastructure/"]
        Routes["routes.ts"] --> Ctrl["controllers/"]
        QH["query/ handlers (Lucid)"]
        RepoImpl["repositories/"]
        Startup["startup/ *_startup_service"]
      end
      subgraph appl["application/"]
        Query["query/ Query + IQueryHandler"]
        Svc["service/"]
        DtoF["dto-factory/"]
        Factory["factory/"]
      end
      subgraph dom["domain/"]
        Model["model/ (Lucid BaseModel)"]
        IRepo["repository/ IRepository"]
        DSvc["service/"]
      end
      Provider["&lt;module&gt;_provider.ts<br/>bind(Interface → Impl)"]
    end

    Ctrl --> Query
    Ctrl --> Svc
    Ctrl --> DtoF
    Svc --> IRepo
    Svc --> Factory
    QH -. implements .-> Query
    RepoImpl -. implements .-> IRepo
    Provider -. wires .-> QH
    Provider -. wires .-> RepoImpl
    QH --> Model
    RepoImpl --> Model

    subgraph common["app/common + app/game (orchestration)"]
      StartupPipe["StartupPipelineFactory<br/>(création de partie)"]
      TurnPipe["TurnPipelineFactory<br/>(passage de tour)"]
    end
    StartupPipe --> Startup
    TurnPipe --> Svc
  end

  Repo -- "HTTP /api/..." --> Routes
  Repo -. types .-> DTO
  DtoF -. returns .-> DTO
  Model --> PG[(PostgreSQL)]
```

### Règles clés (back)

- **Un module = un dossier `app/<module>/`** avec `domain/`, `application/`, `infrastructure/` et un `<module>_provider.ts`. Alias d'import `#<module>/*` déclaré dans `packages/server/package.json`.
- **Dépendances** : `infrastructure → application → domain`. Le domaine ne connaît ni HTTP ni les handlers.
- **Interfaces = classes abstraites** préfixées `I` (`IBudgetRepository`, `IGetBudgetQueryHandler`) : elles servent de token d'injection. L'implémentation est liée dans le provider (`this.app.container.bind(IX, () => new X())`).
- **Lecture** : `XQuery` (objet de paramètres) → `IXQueryHandler` (application) → `XQueryHandler` (infrastructure, Lucid `Model.query()`), avec des variantes `handle` / `handleForDisplay` / `handleForVote` selon les `preload` nécessaires.
- **Écriture** : service applicatif (`@inject()`) qui manipule les modèles et persiste via `IXRepository.save/createMany`.
- **Création d'objets** : factories injectées dans `application/factory/` (`createFromY(...)` typé qui instancie le modèle). Pas de nouveau builder ; les `a<X>().with…().build()` restants sont à migrer vers des factories. Un modèle Lucid ne reçoit pas de dépendance : la création d'objets liés se fait dans le service appelant.
- **Sortie HTTP** : toujours via une `XDtoFactory` qui retourne un type de `@president-challenge/shared`. Jamais de modèle Lucid brut au client.
- **Modèles** : les modèles du domaine sont des `BaseModel` Lucid. `XDefinition` = données statiques d'un scénario (`gameDefinitionIdentifier`), `X` = instance liée à un `gameId`.
- **Orchestration** :
  - création de partie : `app/common/startup/startup_pipeline_factory.ts`, une étape `StartupProcessorStep` par module (`infrastructure/startup/`), l'ordre compte ;
  - tour de jeu : `app/game/application/service/turn-service/turn_pipeline_factory.ts`, étapes `TurnProcessorStep` qui partagent un `TurnDataContext`.
- **Nommage** : fichiers en `snake_case.ts`, un export `default` par fichier. Certains modules utilisent `model/` vs `models/`, `query/` vs `queries/` : **suivre la convention du module existant**.
- **Imports de types injectés** : les classes injectées sont importées en valeur, avec `// eslint-disable-next-line @typescript-eslint/consistent-type-imports` au-dessus (nécessaire pour `@inject()` / reflect-metadata).
- **Pas de commentaires** dans `packages/server` : la règle ESLint `local/no-comments` les supprime (`--fix`). Seules les directives d'outillage (`eslint-…`, `@ts-…`, `prettier-ignore`…) sont conservées.

### Règles clés (front)

- **SPA** Nuxt 4 (`ssr: false`), code dans `packages/client/app/`, Nuxt UI 4 + Tailwind 4.
- **Couches** : page/composant → presenter → store Pinia + module API (`server/repository/modules/`, accessible via `useNuxtApp().$api`).
- **Injection** : presenters `@injectable()` (inversify), enregistrés par symbole dans `config/common.types.ts` + `config/container.ts`, résolus avec `container.get<XPresenter>(COMMON_DEPENDANCY_TYPES.XPresenter)` dans `<script setup>`. Leurs dépendances (stores, `$api`, composables) sont des initialiseurs de champs.
- **État** : un store par ressource avec drapeaux de chargement / erreur et getter `requireX`. Les composants lisent l'état via `presenter.xStore`, ils n'appellent jamais l'API directement.
- **Types** : uniquement les DTO de `@president-challenge/shared/dist/...`.

### Commandes

```sh
pnpm build:shared          # à relancer après toute modif de packages/shared
pnpm dev:backend
pnpm typecheck
pnpm lint:check
pnpm test                  # Japa (tests/unit, tests/functional)
cd packages/server && node ace make:migration <name>
```

## Skills

Skills au format [Agent Skills](https://agentskills.io) dans `.agents/skills/` (lu par OpenCode ; `.claude/skills` est un lien symbolique vers ce dossier pour Claude Code). À charger selon la tâche :

| Skill | Quand l'utiliser |
| --- | --- |
| `backend-module` | Créer un nouveau module ou ajouter un modèle / une table / un repository / une factory à un module existant |
| `backend-dependency-injection` | Injecter un service, repository, query handler ou factory : `@inject()`, interfaces `I*`, bindings de provider |
| `backend-endpoint` | Exposer une donnée ou une action au client : route → controller → query/service → DTO factory → DTO partagé |
| `backend-game-pipeline` | Brancher de la logique à la création d'une partie (startup) ou au passage de tour (turn) |
| `frontend-feature` | Ajouter une page ou une fonctionnalité client : module API → store → presenter (inversify) → page |
| `frontend-ui` | Écrire des templates avec Nuxt UI 4 : modals, tooltips, tableaux, couleurs, toasts |
