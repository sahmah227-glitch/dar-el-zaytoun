/**
 * كل الاتصالات بالـ API بتمر من هنا.
 * السيرفر (Express) هو مصدر البيانات الوحيد — مفيش وصول مباشر لقاعدة البيانات من Next.
 */
/** في السيرفر بنكلم الـAPI مباشرة، وفي المتصفح بنكلم نفس الدومين وNext بيحوّل الطلب (شوف next.config.mjs) */
export const API_URL =
  typeof window === "undefined"
    ? process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
    : "";

class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors || null;
  }
}

export async function apiFetch(path, { method = "GET", body, headers, cookie, revalidate, tags } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    ...(revalidate ? { next: { revalidate, tags: tags || [] } } : { cache: "no-store" }),
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(data.error || "حصل خطأ في الاتصال بالسيرفر", response.status, data.fieldErrors);
  }

  return data;
}

export async function fetchDishes() {
  try {
    const { dishes } = await apiFetch("/api/dishes", { revalidate: 300, tags: ["dishes"] });
    return dishes;
  } catch (error) {
    // الـ API واقع أو لسه بيقوم — بنعرض حالة فاضية بدل صفحة خطأ
    console.warn("[api] مش قادر أجيب المنيو:", error.message);
    return [];
  }
}

export async function fetchDish(slug) {
  try {
    const { dish } = await apiFetch(`/api/dishes/${encodeURIComponent(slug)}`, { revalidate: 300, tags: ["dishes"] });
    return dish;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export async function fetchReservation(ref) {
  try {
    const { reservation } = await apiFetch(`/api/reservations/${encodeURIComponent(ref)}`);
    return reservation;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

/** فحص جلسة الأدمن من داخل Server Component — بنمرر كوكي المتصفح للـ API */
export async function checkAdminSession(cookieHeader) {
  if (!cookieHeader) return false;
  try {
    await apiFetch("/api/admin/session", { cookie: cookieHeader });
    return true;
  } catch {
    return false;
  }
}
