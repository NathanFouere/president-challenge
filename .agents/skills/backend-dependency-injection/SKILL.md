---
name: backend-dependency-injection
description: Injecter une dépendance dans le serveur AdonisJS (conteneur IoC) - @inject(), interfaces en classes abstraites, bindings dans les providers de module, résolution des controllers. À utiliser dès qu'une classe back a besoin d'un service, repository, query handler ou factory.
---

# Injection de dépendances (back)

Conteneur IoC d'AdonisJS + `reflect-metadata`. Deux cas seulement.

## 1. Classe concrète → autowiring, aucun enregistrement

Services, factories, dto-factories, startup/turn steps, controllers : `@inject()` sur la classe, dépendances en `private readonly` dans le constructeur.

```ts
import { inject } from '@adonisjs/core';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import StateFinancialFlowFactory from '#state/application/factory/state_financial_flow_factory';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import IBudgetRepository from '#budget/domain/repository/i_budget_repository';

@inject()
export default class BudgetService {
  constructor(
    private readonly stateFinancialFlowFactory: StateFinancialFlowFactory,
    private readonly budgetRepository: IBudgetRepository,
  ) {}
}
```

- **Import en valeur obligatoire** (pas `import type`) : le type sert de token à l'exécution via `emitDecoratorMetadata`. D'où le `eslint-disable-next-line @typescript-eslint/consistent-type-imports` au-dessus de chaque import injecté.
- Oublier `@inject()` → les paramètres arrivent `undefined`, sans erreur au démarrage.
- Une classe sans dépendance (ex. une factory) n'a pas besoin de `@inject()` pour être injectée.

## 2. Abstraction → classe abstraite `I*` + binding dans le provider

Repositories et query handlers : l'application dépend de l'interface (`domain/repository/i_x_repository.ts`, `application/query/i_x_query_handler.ts`), jamais de l'implémentation `infrastructure/`. L'interface est une **classe abstraite** (une `interface` TS n'existe pas à l'exécution et ne peut pas servir de token).

Binding dans `app/<module>/<module>_provider.ts`, implémentation importée dynamiquement dans `boot()` :

```ts
import AppProvider from '#common/provider';
import IXRepository from '#x/domain/repository/i_x_repository';

export default class XProvider extends AppProvider {
  public async boot(): Promise<void> {
    const { default: XRepository } = await import('#x/infrastructure/repository/x_repository');

    this.app.container.bind(IXRepository, () => new XRepository());
  }
}
```

- `bind` = nouvelle instance à chaque résolution (convention du projet ; les impl. sont sans état).
- Si l'implémentation a elle-même des dépendances : `this.app.container.bind(IX, resolver => resolver.make(X))` avec `@inject()` sur `X`.
- Provider déclaré dans `adonisrc.ts` → `providers`.

## Résolution

- **Controllers** : importés paresseusement dans `infrastructure/routes.ts` (`const C = () => import('#x/infrastructure/controller/c')`), le routeur les construit via le conteneur, donc `@inject()` suffit.
- **`HttpContext`** est injectable (lié par `#common/middleware/container_bindings_middleware`), mais préférer le recevoir en paramètre de méthode du controller.
- Jamais de `new Service(...)` manuel pour une classe qui a des dépendances, et jamais de dépendance injectée dans un modèle Lucid : faire le travail dans le service appelant.
- Ailleurs (script, test) : `await app.container.make(X)`.
