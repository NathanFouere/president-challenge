import { defineConfig, drivers } from '@adonisjs/core/encryption';

import env from '#start/env';

/**
 * The "legacy" driver keeps the AdonisJS v6 encryption format, so data and
 * cookies encrypted before the v7 upgrade can still be decrypted.
 */
export default defineConfig({
  default: 'legacy',
  list: {
    legacy: drivers.legacy({
      keys: [env.get('APP_KEY')],
    }),
  },
});
