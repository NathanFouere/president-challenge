import router from '@adonisjs/core/services/router';
import server from '@adonisjs/core/services/server';

server.errorHandler(() => import('#common/exceptions/handler'));

server.use([
  () => import('#common/middleware/container_bindings_middleware'),
  () => import('@adonisjs/static/static_middleware'),
  () => import('@adonisjs/cors/cors_middleware'),
]);

router.use([
  () => import('@adonisjs/core/bodyparser_middleware'),
  () => import('@adonisjs/session/session_middleware'),
  () => import('@adonisjs/auth/initialize_auth_middleware'),
]);

export const middleware = router.named({
  guest: () => import('#common/middleware/guest_middleware'),
  auth: () => import('#common/middleware/auth_middleware'),
});
