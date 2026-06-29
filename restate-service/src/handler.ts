import * as restate from "@restatedev/restate-sdk";

/**
 * Durable checkout orchestrator.
 *
 * Reserves inventory, charges the customer, and emits a confirmation. Each
 * step is journaled by Restate so the saga survives process restarts.
 */
const checkout = restate.service({
  name: "checkout",
  handlers: {
    run: async (ctx: restate.Context, order: { id: string; amountCents: number }) => {
      const reservationId = await ctx.run("reserve-inventory", async () => {
        const res = await fetch("http://inventory:8080/reserve", {
          method: "POST",
          body: JSON.stringify({ orderId: order.id }),
        });
        return (await res.json()).reservationId as string;
      });

      const paymentId = await ctx.run("charge", async () => {
        const res = await fetch("http://payments:8080/charge", {
          method: "POST",
          body: JSON.stringify({ orderId: order.id, amountCents: order.amountCents }),
        });
        return (await res.json()).paymentId as string;
      });

      return { orderId: order.id, reservationId, paymentId, status: "confirmed" };
    },
  },
});

restate.endpoint().bind(checkout).listen(9080);
