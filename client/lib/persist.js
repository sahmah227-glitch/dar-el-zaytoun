/**
 * حفظ السلة والتفضيلات في localStorage.
 * مسودة الحجز مش بتتحفظ — فيها بيانات شخصية (اسم وموبايل) ومالهاش لازمة على الجهاز.
 */
const STORAGE_KEY = "zaytoun:prefs";
export const PERSIST_VERSION = 2;

function sanitizeCart(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => item && typeof item.id === "string" && Number.isFinite(Number(item.price)))
    .map((item) => ({
      id: item.id,
      nameAr: String(item.nameAr ?? ""),
      name: String(item.name ?? ""),
      price: Number(item.price),
      image: String(item.image ?? ""),
      qty: Math.max(1, Math.min(99, Number(item.qty) || 1)),
    }));
}

function sanitizePreferences(prefs) {
  return {
    locale: prefs?.locale === "en" ? "en" : "ar",
    menuView: prefs?.menuView === "list" ? "list" : "grid",
  };
}

/** ترقية النسخ القديمة بدل ما نرمي بيانات المستخدم */
export function migrate(saved) {
  if (!saved || typeof saved !== "object") return null;
  if (saved.version === PERSIST_VERSION) {
    return { cart: sanitizeCart(saved.cart), preferences: sanitizePreferences(saved.preferences) };
  }
  // v1: cart items كان ممكن تبقى من غير qty، ومفيش menuView
  return {
    cart: sanitizeCart(saved.cart?.items ?? saved.cart),
    preferences: sanitizePreferences(saved.preferences),
  };
}

export function loadPersisted() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function savePersisted(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: PERSIST_VERSION,
        cart: sanitizeCart(state.cart?.items),
        preferences: sanitizePreferences(state.preferences),
      }),
    );
  } catch {
    // التخزين ممتلئ أو متقفل — مش مشكلة توقف الموقع
  }
}
