/**
 * Every call to the API goes through here.
 * The Express API is the only data source; Next never touches the database.
 */
/** Server code calls the API directly; the browser calls its own origin and Next proxies it (see next.config.mjs) */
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
    // API is down or still waking up: show an empty state instead of an error page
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

export async function fetchOrder(ref) {
  try {
    const { order } = await apiFetch(`/api/orders/${encodeURIComponent(ref)}`);
    return order;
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

/** Checks the admin session from a Server Component by forwarding the browser cookie */
export async function checkAdminSession(cookieHeader) {
  if (!cookieHeader) return false;
  try {
    await apiFetch("/api/admin/session", { cookie: cookieHeader });
    return true;
  } catch {
    return false;
  }
}
