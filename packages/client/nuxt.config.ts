// https://nuxt.com/docs/api/configuration/nuxt-config
import 'reflect-metadata';
import * as process from 'node:process';
import { resolve } from 'node:path';
import { config } from 'dotenv';

config({ path: resolve(process.cwd(), '.env.local') });

export default defineNuxtConfig({
  // @nuxt/ui also registers @nuxt/icon, @nuxt/fonts and @nuxtjs/color-mode
  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
  ],
  plugins: [
    '~/plugins/api.ts',
    '~/plugins/check-auth.ts',
    '~/plugins/inversify.ts',
    '~/plugins/chartjs.ts',
    '~/plugins/sse-client.ts',
  ],
  ssr: false,
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      baseURLProxyServer: process.env.NUXT_PUBLIC_BASE_URL_PROXY_SERVER,
    },
  },
  experimental: {
    sharedPrerenderData: false,
    defaults: {
      useAsyncData: {
        deep: true,
      },
    },
  },
  compatibilityDate: '2024-04-03',
  vite: {
    // Vite 8 transpiles with oxc: keep legacy (experimental) decorators for inversify
    oxc: {
      decorator: {
        legacy: true,
      },
    },
  },
});
