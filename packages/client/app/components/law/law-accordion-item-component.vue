<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui';
import type { MinimalLawDto } from '@president-challenge/shared/dist/legislature/minimal-law-dto';

defineProps<{
  rows: MinimalLawDto[];
}>();

const columns: TableColumn<MinimalLawDto>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'description',
    header: 'Description',
  },
  {
    accessorKey: 'voted',
    header: 'Voted',
  },
  {
    accessorKey: 'politicalWeightRequired',
    header: 'Political Weight Required',
  },
  {
    id: 'actions',
    header: 'Actions',
  },
];
</script>

<template>
  <UTable
    :data="rows"
    :columns="columns"
    empty="No laws"
    class="text-left"
  >
    <template #voted-cell="{ row }">
      <span>
        <UIcon
          :name="row.original.voted ? 'i-heroicons-check' : 'i-heroicons-x-mark'"
          class="text-green"
        />
        {{ row.original.voted ? 'Voted' : 'Not voted' }}
      </span>
    </template>
    <template #actions-cell="{ row }">
      <law-modal
        :law-id="row.original.id"
        :already-voted="row.original.voted"
      />
    </template>
  </UTable>
</template>
