---
name: backend-endpoint
description: Ajouter ou modifier un endpoint HTTP du serveur AdonisJS (lecture ou action) en suivant la chaîne route → controller → Query/QueryHandler ou service → DtoFactory → DTO dans packages/shared.
---

# Endpoint back

Exemples : lecture `app/budget/infrastructure/controller/get_budget_controller.ts`, action `app/law/infrastructure/controllers/vote_law_controller.ts`.

## 1. DTO partagé (`packages/shared/src/<module>/<x>-dto.ts`)

`export interface XDto { ... }`. Puis `pnpm build:shared`. Côté serveur, importer en type depuis `@president-challenge/shared/dist/<module>/<x>-dto.js`.

## 2. Lecture : Query + handler

- `application/query/get_<x>_query.ts` : classe de paramètres immuable (`constructor(public readonly gameId: number, ...)`).
- `application/query/i_get_<x>_query_handler.ts` : `export default abstract class IGetXQueryHandler { abstract handle(q): Promise<X>; }`. Ajouter des variantes (`handleForDisplay`, `handleForVote`...) quand les `preload` diffèrent selon l'usage.
- `infrastructure/query/get_<x>_query_handler.ts` : `implements IGetXQueryHandler`, construit `X.query().where(...).preload(...)`, factorise les preloads dans une méthode privée à options.
- Binder dans `<module>_provider.ts`.

## 3. Action : service applicatif

`application/service/<verbe>_<x>_service.ts`, `@inject()`, dépend des **interfaces** (`IXRepository`, `IGetXQueryHandler`) et d'autres services. Vérifie les règles métier (lever une `Error` ou une erreur dédiée de `application/error/`), modifie les modèles, persiste via les repositories. Pas d'accès HTTP ici.

## 4. DTO factory

`application/dto-factory/<x>_dto_factory.ts`, `@inject()`, méthode `createFromX(x): Promise<XDto>`. Composer les factories existantes (`Minimal…DtoFactory`, `ChartDataFactory` de `#common/utils`) plutôt que dupliquer.

## 5. Controller

`infrastructure/controller(s)/<verbe>_<x>_controller.ts` :
```ts
@inject()
export default class GetXController {
  constructor(
    private readonly xDtoFactory: XDtoFactory,
    private readonly getXQueryHandler: IGetXQueryHandler,
  ) {}

  public async getX({ auth, params, response }: HttpContext) {
    try {
      auth.getUserOrFail();
      const x = await this.getXQueryHandler.handleForDisplay(new GetXQuery(params.gameId));
      return await this.xDtoFactory.createFromX(x);
    }
    catch (error) {
      console.error(error);
      return response.internalServerError({ message: 'Something went wrong', error });
    }
  }
}
```
Le controller orchestre seulement : récupérer, appeler le service, mapper en DTO. Pas de logique métier.

## 6. Route

Dans `infrastructure/routes.ts` du module qui porte le préfixe d'URL (ex. les lois sont sous `api/legislature`, dans `app/legislature/infrastructure/routes.ts`) :
```ts
const GetXController = () => import('#<module>/infrastructure/controller/get_x_controller');
router.get('/x/:gameId', [GetXController, 'getX']).use(middleware.auth());
```

## 7. Client

Ajouter l'appel dans `packages/client/server/repository/modules/` en typant avec le DTO partagé.

## Vérifier

`pnpm typecheck`, `pnpm lint:check`.
