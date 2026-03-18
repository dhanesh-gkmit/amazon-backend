module.exports = {
  routes: [
    {
      method: "GET",
      path: "/orders",
      handler: "order.getOrders",
      config: {
        auth: false,
        policies: ["global::admin-auth"],
      },
    },
    {
      method: "GET",
      path: "/orders/:id",
      handler: "order.getOrderDetails",
      config: {
        auth: false,
        policies: ["global::admin-auth"],
      },
    },
  ],
};