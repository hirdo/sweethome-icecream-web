import type { CartProduct } from "@/contexts/CartContext";

export type ShippingMethod = "standard" | "express";

/** The database charges the same fees (private.create_order). If they differ, it refuses the order. */
export const SHIPPING_FEES: Record<ShippingMethod, { vnd: number; usd: number }> = {
  standard: { vnd: 15000, usd: 0.6 },
  express: { vnd: 30000, usd: 1.2 },
};

/** Only what was picked and how many. The database looks up the prices itself. */
export const toOrderLines = (items: (CartProduct & { quantity: number })[]) =>
  items.map(({ id, mix, quantity }) =>
    mix
      ? { quantity, mix: { vessel: mix.vessel, scoops: mix.scoops.map((scoop) => scoop.flavor_id), toppings: mix.toppings.map((topping) => topping.id) } }
      : { quantity, flavor_id: id },
  );

/** Reasons that create_order gives for refusing an order and that the customer can do something about. */
const KNOWN_REASONS = ["price_changed", "item_unavailable", "invalid_customer"];
export const refusalKey = (message: string) => `payment.errors.${KNOWN_REASONS.includes(message) ? message : "unknown"}`;

export const paymentPath = (orderId: string) => `/orders/${orderId}/payment`;

