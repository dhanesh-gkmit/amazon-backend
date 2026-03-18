module.exports = {
  async stats(ctx) {
    try {

      const orders = await strapi.entityService.findMany(
        "api::order.order",
        {
          populate: {
            orderItems: true,
          },
          pagination: { pageSize: 10000 },
        }
      );

      let revenue = 0;
      const uniqueOrders = new Set();

      orders.forEach(order => {

        // unique order numbers store
        uniqueOrders.add(order.orderNumber);

        order.orderItems.forEach(item => {
          revenue += Number(item.priceAtPurchase) * item.quantity;
        });

      });

      const totalOrders = uniqueOrders.size;

      const customers = await strapi.entityService.count(
        "api::customer.customer",
        {
          filters: {
            isSuspended: false,
            isActive: true,
          },
        }
      );

      ctx.send({
        revenue,
        totalOrders,
        activeCustomers: customers,
      });

    } catch (error) {

      if (error.status === 401) {
        throw error;
      }

      console.error("Dashboard Stats Error:", error);
      ctx.throw(500, "Dashboard query failed");
    }
  },
    async trendingProducts(ctx) {
        try {
            const items = await strapi.entityService.findMany(
                "api::order-item.order-item",
                {
                    populate: {
                        product: { populate: ["image"] },
                    },
                    pagination: { pageSize: 10000 },
                }
            );
            
            const map = {};

            items.forEach(item => {
                const product = item.product;
                if (!product) return;

                if (!map[product.id]) {
                    map[product.id] = {
                        id: product.id,
                        title: product.title,
                        image: product.image?.url,
                        totalSold: 0,
                    };
                }

                map[product.id].totalSold += item.quantity;
            });

            const trending = Object.values(map)
                .sort((a, b) => b.totalSold - a.totalSold)
                .slice(0, 5);

            ctx.send(trending);

        } catch(error) {
            if (error.status === 401) {
                throw error;
            }
            ctx.throw(500, "Trending query failed");
        }
    },


    async countryUsers(ctx) {
        try {
            const db = strapi.db.connection;

            const result = await db("customers")
                .select("country")
                .count("id as total")
                .whereNotNull("published_at")
                .groupBy("country");

            const formatted = result.map(row => ({
                id: row.country,
                country: row.country,
                total: Number(row.total),
            }));


            ctx.send(formatted);

        } catch(error) {
            if (error.status === 401) {
                throw error;
            }
            ctx.throw(500, "Country users query failed");
        }
    },

    async getRecentOrders(ctx) {

        const orders = await strapi.entityService.findMany(
            "api::order.order",
            {
                populate: {
                    customer: true,
                    orderItems: true,
                },
                sort: { createdAt: "desc" },
                limit: 8,
            }
        );

        const formatted = orders.map(order => {

            let total = 0;

            order.orderItems.forEach(item => {
                total += Number(item.priceAtPurchase) * item.quantity;
            });

            return {
                id: order.id,
                orderNumber: order.orderNumber,
                customerName: order.customer?.name || "N/A",
                date: order.createdAt,
                status: order.orderStatus,
                amount: total,
            };
        });

        ctx.send(formatted);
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