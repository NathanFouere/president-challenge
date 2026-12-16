import { defineConfig, stores } from '@adonisjs/session';
import env from '#start/env';

const sessionConfig = defineConfig({
  enabled: true,
  cookieName: 'adonis-session',

  clearWithBrowser: false,

  age: '1d',

  cookie: {
    path: '/',
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
  },

  store: env.get('SESSION_DRIVER'),

  stores: {
    cookie: stores.cookie(),
  },
});

export default sessionConfig;
