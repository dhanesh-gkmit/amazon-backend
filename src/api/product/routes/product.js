module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/products/list',
      handler: 'product.list',
      config: {
        auth: false,
        policies: ['global::admin-auth'],
      },
    },
    {
      method: "POST",
      path: "/products/create",
      handler: "product.create",
      config: {
        auth: false,
        policies: ["global::admin-auth"],
      },
    },
    {
      method: "DELETE",
      path: "/products/:id",
      handler: "product.delete",
      config: {
        auth: false,
        policies: ["global::admin-auth"],
      },
    },
    {
      method: "PUT",
      path: "/products/:id",
      handler: "product.update",
      config: {
        auth: false,
        policies: ["global::admin-auth"],
      },
    }
  ],
};