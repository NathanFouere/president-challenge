---
name: frontend-feature
description: Ajouter une page ou une fonctionnalité au client Nuxt (packages/client) en suivant la chaîne module API → store Pinia → presenter inversify → page/composant. À utiliser pour afficher une nouvelle donnée du back ou déclencher une action.
---

# Fonctionnalité front (Nuxt 4, SPA)

Chaîne : `page/composant` → `presenter` (inversify) → `store` (Pinia) + `module` API → serveur. Exemple complet et court : budget (`state.module.ts`, `budget.store.ts`, `budget.presenter.ts`, `budget-modal.vue`).

## 1. Appel API

- DTO dans `packages/shared/src/<module>/`, puis `pnpm build:shared`. Import côté client : `@president-challenge/shared/dist/<module>/<x>-dto`.
- URL dans `server/repository/routes.client.ts` (`Routes.<Domaine>.<Action>(params)`).
- Méthode dans `server/repository/modules/<domaine>.module.ts` (classe qui `extends FetchFactory`) :
  ```ts
  public async getBudget(budgetId: number): Promise<BudgetDto> {
    return this.call<BudgetDto>({ method: 'GET', url: this.RESOURCE.GetBudget(budgetId) });
  }
  ```
  Nouveau module : l'instancier dans `app/plugins/api.ts` (`IApiInstance` + `modules`). Il est ensuite accessible via `useNuxtApp().$api.<domaine>`.

## 2. Store Pinia `app/store/<domaine>/<x>.store.ts`

`defineStore('<x>Store', { state, getters, actions })` : la donnée (`x: XDto | null`), des drapeaux `gettingX` / `errorOnGetX`, des getters `isGettingX`, `hasX`, `requireX` (lève une erreur si `null`), des actions `setX`, `setIsGettingX`/`unsetIsGettingX`. `persist: true` seulement pour ce qui doit survivre au rechargement (ex. partie sélectionnée).

## 3. Presenter `app/presenters/<domaine>/<x>.presenter.ts` (injection)

```ts
@injectable()
export class BudgetPresenter {
  private readonly stateModule: StateModule = useNuxtApp().$api.state;
  private readonly toast = useCustomToast();
  public readonly budgetStore = useBudgetStore();

  public async getBudget(budgetId: number): Promise<void> {
    this.budgetStore.setIsGettingBudget();
    try {
      this.budgetStore.setBudget(await this.stateModule.getBudget(budgetId));
    }
    catch {
      this.budgetStore.setErrorOnGetBudget();
      this.toast.showError('Error fetching budget');
    }
    this.budgetStore.unsetIsGettingBudget();
  }
}
```

- Le presenter orchestre (appel, store, toast) ; les stores sont exposés en `public` pour le template.
- Dépendances récupérées en initialiseurs de champs (`useNuxtApp()`, `useXStore()`, composables), pas par constructeur : le presenter doit donc être résolu **dans un contexte Nuxt** (`<script setup>`, plugin, middleware).
- Enregistrement : symbole dans `config/common.types.ts` (`XPresenter: Symbol.for('XPresenter')`) puis `container.bind<XPresenter>(COMMON_DEPENDANCY_TYPES.XPresenter).to(XPresenter)` dans `config/container.ts`.
- Décorateurs legacy (`vite.oxc.decorator.legacy` dans `nuxt.config.ts`) : ne pas retirer, inversify en dépend.

## 4. Page / composant

```ts
usePageTitle().setTitle('Budget');
const budgetPresenter = container.get<BudgetPresenter>(COMMON_DEPENDANCY_TYPES.BudgetPresenter);
onMounted(() => budgetPresenter.getBudget(props.budgetId));
```

- Template : lire l'état via `presenter.xStore.*` (skeleton si `isGettingX`, puis `requireX`).
- Nouvelle page : `app/pages/<route>/index.vue`, chemin dans `config/routes/nuxt-routes.ts` (`NUXT_ROUTES`), lien dans `links` de `app/layouts/default.vue` (désactivé sans partie sélectionnée si besoin).
- L'auth est gérée globalement par `app/middleware/default.global.ts`.
- Composants UI : voir le skill `frontend-ui`.

## Vérifier

`pnpm --filter @president-challenge/client typecheck` (nuxt typecheck) et `pnpm lint:check`.
