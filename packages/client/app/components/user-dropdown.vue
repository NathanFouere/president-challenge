<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';
import container from '../../config/container';
import type { AuthPresenter } from '../presenters/auth.presenter';
import { COMMON_DEPENDANCY_TYPES } from '../../config/common.types';

const authPresenter = container.get<AuthPresenter>(COMMON_DEPENDANCY_TYPES.AuthPresenter);

const logout = async () => {
  await authPresenter.logout();
};

const items = computed<DropdownMenuItem[][]>(() => [
  [
    {
      slot: 'account' as const,
      label: '',
      disabled: true,
    },
  ],
  [
    {
      label: 'Sign out',
      icon: authPresenter.logoutStore.isLoggingOut ? 'i-heroicons-arrow-path' : 'i-heroicons-arrow-left-on-rectangle',
      onSelect: logout,
    },
  ],
]);
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ side: 'top', align: 'start' }"
    :ui="{ content: 'w-(--reka-dropdown-menu-trigger-width)' }"
    class="w-full"
  >
    <UButton
      color="neutral"
      variant="ghost"
      class="w-full data-[state=open]:bg-elevated"
      :label="authPresenter.userStore.user!.fullName"
    />
    <template #account>
      <div class="text-left">
        <p>
          Signed in as {{ authPresenter.userStore.user!.fullName }}
        </p>
        <p class="truncate font-medium text-highlighted">
          {{ authPresenter.userStore.user!.email }}
        </p>
      </div>
    </template>
  </UDropdownMenu>
</template>
