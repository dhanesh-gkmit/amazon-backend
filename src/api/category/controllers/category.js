"use strict";

const { createCoreController } = require("@strapi/strapi").factories;

module.exports = createCoreController("api::category.category", ({ strapi }) => ({

  async list(ctx) {
    try {
      const categories = await strapi.entityService.findMany(
        "api::category.category",
        {
          fields: ["id", "name"],
          sort: { name: "asc" },
        }
      );

      ctx.body = {
        success: true,
        data: categories,
      };

    } catch (error) {
      ctx.throw(500, error);
    }
  },

}));