module.exports = {
    routes: [
        {
            method: "GET",
            path: "/customers/page-data",
            handler: "customer.getCustomersPageData",
            config: {
                auth: false,
                policies: ["global::admin-auth"],
            },
        },
        {
            method: "GET",
            path: "/customer/orders/:id",
            handler: "customer.getOrderDetails",
            config: {
                auth: false,
                policies: ["global::admin-auth"],
            },
        }
    ],
};