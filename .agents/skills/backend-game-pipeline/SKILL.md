---
name: backend-game-pipeline
description: Brancher de la logique de jeu sur la création d'une partie (StartupPipeline / StartupProcessorStep) ou sur le passage de tour (TurnPipeline / TurnProcessorStep, TurnDataContext). À utiliser pour initialiser les données d'un module dans une nouvelle partie ou faire évoluer l'état à chaque tour.
---

# Pipelines de jeu

## Création de partie (startup)

`StartupService.initialize(gameId, gameDefinitionIdentifier)` → `StartupPipelineFactory` → exécute les étapes dans l'ordre.

Ajouter une étape :
1. `app/<module>/infrastructure/startup/<module>_startup_service.ts` :
   ```ts
   @inject()
   export default class XStartupService implements StartupProcessorStep {
     constructor(
       private readonly xDefinitionRepository: IXDefinitionRepository,
       private readonly xRepository: IXRepository,
       private readonly xFactory: XFactory,
     ) {}

     public async execute(gameId: number, gameDefinitionIdentifier: string): Promise<void> {
       const definitions = await this.xDefinitionRepository.findAll();
       await this.xRepository.createMany(definitions.map(d => this.xFactory.createFromDefinition(d, gameId)));
     }
   }
   ```
   Principe : lire les `XDefinition` du scénario (filtrées par `gameDefinitionIdentifier` si besoin) et créer les instances `X` liées au `gameId` via une factory (cf. `LawFactory`, `StateFactory`).
2. L'injecter et l'insérer dans la liste de `app/common/startup/startup_pipeline_factory.ts`. **L'ordre compte** : placer l'étape après celles dont elle lit les données (ex. `budget` après `state`).
3. Valeurs de configuration statiques : `packages/server/game-config/<module>/*.json`, importées via `import cfg from '#game-config/<module>/<file>.json' with { type: 'json' };`.

## Passage de tour (turn)

`ChangeTurnService` charge un `TurnDataContext` (`load_turn_data_context_service.ts`) puis `TurnPipelineFactory` exécute : économie → bonheur → politique → défaite → sauvegarde → fin de partie.

Ajouter une logique par tour :
- Si elle relève d'un thème existant (économie, bonheur, politique), l'ajouter dans le `Turn*Service` correspondant en déléguant à un service du module concerné.
- Sinon créer une étape dans `app/game/application/service/turn-service/` :
  ```ts
  @inject()
  export default class TurnXService extends TurnProcessorStep {
    constructor(private readonly xService: XService) {
      super('Processing X'); // message affiché au client pendant le traitement
    }

    public async execute(context: TurnDataContext, stream: GameTurnProcessStreamData): Promise<void> {
      super.updateStreamData(stream);
      await this.xService.process(context);
    }
  }
  ```
  puis l'ajouter à `turn_pipeline_factory.ts` **avant** `saveTurnService` si ses modifications doivent être persistées par la sauvegarde.
- Les données nécessaires à plusieurs étapes vont dans `TurnDataContext` (chargées une fois), pas rechargées dans chaque étape.
- Valeurs historisées par tour : réutiliser le modèle `SaveAmountForTurn` de `#common`, instancié via une factory (cf. `budget_level_per_turn`).

## Vérifier

`pnpm typecheck`, puis lancer une partie en local (`pnpm dev:backend`) et passer un tour.
