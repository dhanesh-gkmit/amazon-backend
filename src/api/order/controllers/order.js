module.exports = {

  async getOrders(ctx) {
    try {
      const orders = await strapi.entityService.findMany(
        "api::order.order",
        {
          publicationState: "preview",
          populate: {
            customer: true,
            transporter: true,
            orderItems: true,
          },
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
        };
      });

      ctx.send(formattedOrders);

    } catch (err) {
      console.error("Orders Fetch Error:", err);
      ctx.throw(500, "Orders fetch failed");
    }
  },

  // ✅ GET SINGLE ORDER DETAILS
  async getOrderDetails(ctx) {
    const { id } = ctx.params;

    try {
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
      }));

      ctx.send({
        orderNumber: order.orderNumber,
        customerName: order.customer?.name,
        transporterName: order.transporter?.companyName || "N/A",
        items,
      });

    } catch (err) {
      console.error("Order Details Error:", err);
      ctx.throw(500, "Order details fetch failed");
    }
  }

};