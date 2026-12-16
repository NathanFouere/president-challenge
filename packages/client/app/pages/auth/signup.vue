<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui';
import container from '../../../config/container';
import type { AuthPresenter } from '../../presenters/auth.presenter';
import { COMMON_DEPENDANCY_TYPES } from '../../../config/common.types';
import { NUXT_ROUTES } from '../../../config/routes/nuxt-routes';

usePageTitle().setTitle('Signup');
const authPresenter = container.get<AuthPresenter>(COMMON_DEPENDANCY_TYPES.AuthPresenter);

const fields = [
  {
    name: 'fullName',
    type: 'text',
    label: 'Full Name',
    placeholder: 'Enter your full name',
  },
  {
    name: 'email',
    type: 'email',
    label: 'Email',
    placeholder: 'Enter your email',
  },
  {
    name: 'password',
    type: 'password',
    label: 'Password',
    placeholder: 'Enter your password',
  },
];

interface IForm {
  fullName: string;
  email: string;
  password: string;
}

const validate = (state: IForm) => {
  const errors: FormError[] = [];
  if (!state.fullName) errors.push({ name: 'fullName', message: 'Name is required' });
  if (!state.email) errors.push({ name: 'email', message: 'Email is required' });
  if (!state.password) errors.push({ name: 'password', message: 'Password is required' });
  return errors;
};

async function onSubmit(event: FormSubmitEvent<IForm>) {
  await authPresenter.signup(event.data.email, event.data.fullName, event.data.password);
}
</script>

<template>
  <div class="flex items-center justify-center">
    <UCard class="max-w-sm w-full bg-white/75 dark:bg-white/5 backdrop-blur">
      <UAuthForm
        :fields="fields"
        :validate="validate"
        title="Create an account"
        :ui="{ header: 'text-center', footer: 'text-center' }"
        :submit="{ label: 'Create account' }"
        :loading="authPresenter.signupStore.getIsRegistering"
        @submit="onSubmit"
      >
        <template #description>
          Already have an account?
          <NuxtLink
            :to="NUXT_ROUTES.login"
            class="text-primary font-medium"
          >
            Login
          </NuxtLink>.
        </template>

        <template
          v-if="authPresenter.signupStore.getError"
          #validation
        >
          <UAlert
            color="error"
            icon="i-heroicons-information-circle-20-solid"
            :title="authPresenter.signupStore.getError"
          />
        </template>

        <template #footer>
          By signing up, you agree to our
          <NuxtLink
            to="/packages/client/public"
            class="text-primary font-medium"
          >
            Terms of Service
          </NuxtLink>.
        </template>
      </UAuthForm>
    </UCard>
  </div>
</template>
