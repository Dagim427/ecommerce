// The only allowed moves for an order. Anything else is rejected.
//   pending -> processing -> shipped -> delivered
//   pending or processing -> cancelled
// "delivered" and "cancelled" are final.
export const ORDER_TRANSITIONS = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const ORDER_STATUSES = Object.keys(ORDER_TRANSITIONS);

export const PAYMENT_STATUSES = ["unpaid", "paid"];

export const canMoveOrder = (from, to) =>
  ORDER_TRANSITIONS[from]?.includes(to) ?? false;
