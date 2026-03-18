module.exports = {
  routes: [
    {
      method: "GET",
      path: "/categories/list",
      handler: "category.list",
      config: {
        auth: false,
        policies: ["global::admin-auth"],
      },
    },
  ],
};