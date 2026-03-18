module.exports = {
    routes: [
        {
            method: "GET",
            path: "/dashboard/stats",
            handler: "dashboard.stats",
            config: {
                auth: false,
                policies: ["global::admin-auth"],
            },
        },
        {
            method: "GET",
            path: "/dashboard/trending-products",
            handler: "dashboard.trendingProducts",
            config: {
                auth: false,
                policies: ["global::admin-auth"],
            },
        },
        {
            method: "GET",
            path: "/dashboard/country-users",
            handler: "dashboard.countryUsers",
            config: {
                auth: false,
                policies: ["global::admin-auth"],
            },
        },
        {
            method: "GET",
            path: "/dashboard/orders",
            handler: "dashboard.getRecentOrders",
            config: {
                auth: false,
                policies: ["global::admin-auth"],
            },
        },
        {
            method: "GET",
            path: "/dashboard/orders/:id",
            handler: "dashboard.getOrderDetails",
            config: {
                auth: false,
                policies: ["global::admin-auth"],
            },
        }
    ],
};