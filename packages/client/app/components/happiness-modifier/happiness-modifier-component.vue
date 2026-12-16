<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui';
import type HappinessModifierDto from '@president-challenge/shared/dist/common/happiness-modifier-dto';
import { HappinessModifierType } from '@president-challenge/shared/dist/common/happiness-modifier-type';

defineProps<{
  happinessModifiers: HappinessModifierDto[];
}>();

const columns: TableColumn<HappinessModifierDto>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'description',
    header: 'Description',
  },
  {
    accessorKey: 'type',
    header: 'Type',
  },
  {
    accessorKey: 'duration',
    header: 'Duration',
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
  },
];
</script>

<template>
  <UTable
    :data="happinessModifiers"
    :columns="columns"
    empty="No happiness modifiers"
    class="text-left text-yellow-500"
  >
    <template #amount-cell="{ row }">
      <span
        :class="{
          'text-green-500': row.original.amount > 0,
          'text-red-500': row.original.amount < 0,
        }"
      >
        {{ row.original.amount }}
      </span>
    </template>
    <template #type-cell="{ row }">
      <span
        :class="{
          'text-yellow-500': row.original.type === HappinessModifierType.TEMPORARY,
          'text-orange-500': row.original.type === HappinessModifierType.PERMANENT,
        }"
      >
        {{ row.original.type }}
      </span>
    </template>
  </UTable>
</template>
