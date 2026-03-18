'use strict';

module.exports = {

    async getCustomersPageData(ctx) {
        try {

            const users = await strapi.entityService.findMany(
                "api::customer.customer",
                {
                    filters: { isActive: true },
                    sort: { name: "asc" },
                    pagination: { pageSize: 10000 },
                }
            );

            const orders = await strapi.entityService.findMany(
                "api::order.order",
                {
                    publicationState: "preview",
                    populate: {
                        customer: true,
                        transporter: true,  
                        orderItems: {
                            populate: {
                                product: {
                                    populate: [
                                        "category",
                                        "seller",  
                                    ],
                                },
                            },
                        },
                    },
                    pagination: { pageSize: 10000 },
                }
            );

            const categories = await strapi.entityService.findMany(
                "api::category.category",
                {
                    filters: { isActive: true },
                    sort: { name: "asc" },
                    pagination: { pageSize: 10000 },
                }
            );

            const formattedOrders = orders.map(order => {

                let total = 0;

                order.orderItems.forEach(item => {
                    total += Number(item.priceAtPurchase) * item.quantity;
                });

                return {
                    id: order.id,
                    orderNumber: order.orderNumber,
                    customerId: order.customer?.id,
                    customerName: order.customer?.name,
                    transporterName: order.transporter?.companyName || "N/A",
                    status: order.orderStatus,
                    date: order.createdAt,
                    amount: total,

                    items: order.orderItems.map(item => ({
                        id: item.id,
                        quantity: item.quantity,
                        price: Number(item.priceAtPurchase),
                        total: Number(item.priceAtPurchase) * item.quantity,
                        categoryId: item.product?.category?.id,
                        categoryName: item.product?.category?.name,
                        sellerName: item.product?.seller?.name || "Amazon",
                    })),
                };
            });

            ctx.send({
                users,
                orders: formattedOrders,
                categories,
            });

        } catch (err) {
            console.error("Customers Page Error:", err);
            ctx.throw(500, "Customers page query failed");
        }
    },
    async getOrderDetails(ctx) {
        const { id } = ctx.params;

        const order = await strapi.entityService.findOne(
            "api::order.order",
            id,
            {
                populate: {
                    customer: true,
                    transporter: true,
                    orderItems: {
                        populate: {
                            product: {
                                populate: ["image", "seller"],
                            },
                        },
                    },
                },
            }
        );

        const items = order.orderItems.map(item => ({
            id: item.id,
            title: item.product?.title,
            image: item.product?.image?.url,
            quantity: item.quantity,
            price: Number(item.priceAtPurchase),
            total: Number(item.priceAtPurchase) * item.quantity,
            sellerName:
                item.product?.ownershipType === "AMAZON"
                    ? "Amazon"
                    : item.product?.seller?.buisnessName || "N/A",
        }));

        ctx.send({
            orderNumber: order.orderNumber,
            customerName: order.customer?.name,
            transporterName: order.transporter?.companyName || "N/A",
            items,
        });
    }

};