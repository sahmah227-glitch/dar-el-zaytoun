/** Order status labels and colours, shared by the customer pages and the admin panel. */
export const ORDER_STATUS_META = {
  pending: { label: "جديد", hint: "استلمنا طلبك وهنكلمك لتأكيده", className: "border-gold/40 bg-gold/15 text-brass" },
  preparing: { label: "بيتحضر", hint: "المطبخ شغال على طلبك", className: "border-olive/35 bg-olive/10 text-olive" },
  out_for_delivery: { label: "خرج للتوصيل", hint: "الطلب في الطريق ليك", className: "border-gold/40 bg-gold/15 text-brass" },
  delivered: { label: "اتسلّم", hint: "بالهنا والشفا", className: "border-olive/35 bg-olive/10 text-olive" },
  cancelled: { label: "ملغي", hint: "الطلب اتلغى — كلمنا لو فيه حاجة", className: "border-clay/35 bg-clay/10 text-clay" },
};

export const ORDER_STATUS_ORDER = ["pending", "preparing", "out_for_delivery", "delivered", "cancelled"];

export function orderStatusMeta(status, type) {
  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
  if (status === "out_for_delivery" && type === "pickup") {
    return { ...meta, label: "جاهز للاستلام", hint: "طلبك جاهز في الفرع" };
  }
  return meta;
}

export function orderTypeLabel(type) {
  return type === "pickup" ? "استلام من الفرع" : "توصيل";
}

/** The steps a customer sees, in order, for their order type. */
export function orderSteps(type) {
  return [
    { id: "pending", label: "جديد" },
    { id: "preparing", label: "بيتحضر" },
    { id: "out_for_delivery", label: type === "pickup" ? "جاهز للاستلام" : "خرج للتوصيل" },
    { id: "delivered", label: "اتسلّم" },
  ];
}
