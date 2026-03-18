'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController(
  'api::admin-account.admin-account',
  ({ strapi }) => ({
    async login(ctx) {
      const { email, password } = ctx.request.body;

      if (!email || !password) {
        return ctx.badRequest("Invalid email or password");
      }

      const user = await strapi.db
        .query('api::admin-account.admin-account')
        .findOne({
          where: { email },
        });

      if (!user) {
        return ctx.badRequest("Invalid email or password");
      }

      if (user.password !== password) {
        return ctx.badRequest("Invalid email or password");
      }

      const token = strapi.plugin('users-permissions')
        .service('jwt')
        .issue({
          id: user.id,
          role: user.role,
        });

      ctx.send({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    },
  })
);