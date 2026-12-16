---
name: frontend-ui
description: Écrire ou modifier des composants Vue du client avec Nuxt UI 4 et Tailwind 4 (modals, tooltips, tableaux, couleurs, icônes, toasts, chargement). À utiliser pour tout travail de template dans packages/client/app.
---

# UI front (Nuxt UI 4 + Tailwind 4)

Thème dans `app/app.config.ts` (`primary: emerald`, `neutral: stone`), CSS dans `app/assets/css/main.css`. Toute l'app est dans `<UApp>` (`app.vue`), requis pour toasts, tooltips et overlays. Doc : https://ui.nuxt.com/docs.

## Conventions du projet

- **Couleurs** : uniquement sémantiques (`primary`, `success`, `warning`, `error`, `info`, `neutral`), jamais `red`/`gray`/`green`. Texte : `text-muted`, `text-highlighted`.
- **Icônes** : `i-heroicons-*` (collection installée).
- **Chargement** : `USkeleton` dimensionné par classes (`class="h-6 w-40"`) tant que `store.isGettingX`.
- **Toasts** : `useCustomToast()` (`showSuccess` / `showError` / `showInfo`), pas `useToast()` direct.
- **Séparateur** : `USeparator`.

## Modal (bouton + modal dans le même composant)

```vue
<UButton label="Details" @click="isOpen = true" />
<UModal v-model:open="isOpen" :ui="{ content: 'sm:max-w-4xl' }">
  <template #content>
    <UCard>
      <template #header>…</template>
      …
      <template #footer>…</template>
    </UCard>
  </template>
</UModal>
```
Charger la donnée dans un `watch(isOpen, …)` quand il passe à `true`.

## Tooltip

Pas d'élément wrapper en v4 : classes et événements vont sur l'enfant. Toujours envelopper le déclencheur dans un `div` si c'est un bouton potentiellement `disabled` ou un composant à plusieurs racines.
```vue
<UTooltip :text="reason">
  <div class="inline-block"><UButton :disabled="…" /></div>
</UTooltip>
```
Contenu riche : slot `#content`.

## Tableau

```ts
const columns: TableColumn<LawDto>[] = [
  { accessorKey: 'name', header: 'Name' },
  { id: 'actions', header: 'Actions' },
];
```
```vue
<UTable :data="rows" :columns="columns" empty="No laws">
  <template #actions-cell="{ row }">{{ row.original.id }}</template>
</UTable>
```
Slots `#<accessorKey|id>-cell`, donnée via `row.original`.

## Autres

- Menus : `UDropdownMenu` avec items `{ label, icon, onSelect }`, groupes en tableau de tableaux.
- Accordéon : contenu personnalisé dans `#body="{ item }"`.
- Navigation latérale : `UNavigationMenu` dans `UDashboardSidebar` (`app/layouts/default.vue`).
- Formulaires d'auth : `UAuthForm` avec `:submit="{ label }"`, `@submit="(e: FormSubmitEvent<T>) => …e.data"`, erreurs `{ name, message }`.
