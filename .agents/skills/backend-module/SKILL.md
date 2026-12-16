---
name: backend-module
description: Créer un module DDD dans packages/server/app ou y ajouter un modèle Lucid, une migration, un repository (interface + impl) et une factory. À utiliser pour toute nouvelle entité ou table côté back.
---

# Module back (domain / application / infrastructure)

Référence la plus simple à copier : `packages/server/app/budget/`. Pour le câblage des dépendances, voir le skill `backend-dependency-injection`.

## Nouveau module

1. Arborescence :
   ```
   app/<module>/
     <module>_provider.ts
     domain/model/            # modèles Lucid
     domain/repository/       # i_<x>_repository.ts (classes abstraites)
     application/factory/
     application/query/
     application/service/
     application/dto-factory/
     infrastructure/repository/
     infrastructure/query/
     infrastructure/controller/
     infrastructure/routes.ts # seulement si le module expose des routes
   ```
2. Alias dans `packages/server/package.json` → `"imports"` : `"#<module>/*": "./app/<module>/*.js"`.
3. `adonisrc.ts` : ajouter `() => import('#<module>/<module>_provider')` dans `providers`, et `() => import('#<module>/infrastructure/routes')` dans `preloads` si routes.

## Ajouter une entité

1. **Migration** : `cd packages/server && node ace make:migration <name>`. `up`/`down` symétriques, colonnes en `snake_case`, FK `game_id` (instance) ou `game_definition_identifier` (définition).
2. **Modèle** `domain/model/<x>.ts` : `export default class X extends BaseModel`, `@column` en camelCase, relations `@belongsTo/@hasMany` avec `() => Model`. Logique métier simple sur le modèle (`law.isVoted()`, `game.updatePoliticalWeight()`), sans dépendance injectée ni création d'autres objets.
3. **Interface repository** `domain/repository/i_<x>_repository.ts` :
   ```ts
   export default abstract class IXRepository {
     abstract save(x: X): Promise<void>;
     abstract createMany(xs: X[]): Promise<void>;
   }
   ```
   N'y mettre que de l'écriture ou des lectures triviales ; les lectures riches passent par des query handlers (voir skill `backend-endpoint`).
4. **Implémentation** `infrastructure/repository/<x>_repository.ts` : `implements IXRepository`, appelle Lucid (`x.save()`, `X.createMany()`).
5. **Binding** de l'interface dans `<module>_provider.ts` (voir `backend-dependency-injection`).
6. **Factory** `application/factory/<x>_factory.ts` : classe sans état, méthodes `createFromY(...)` typées qui instancient le modèle et assignent ses champs (référence : `#state/application/factory/state_financial_flow_factory`). Pas de nouveau builder : les `a<X>()` restants sont à remplacer par des factories.

## Vérifier

`pnpm typecheck` et `pnpm lint:check` depuis la racine.
