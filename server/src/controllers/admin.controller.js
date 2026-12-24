import { ADMIN_COOKIE, ADMIN_SESSION_TTL, checkPassword, createSessionToken } from "../lib/auth.js";
import { createDish, deleteDish, dishInputSchema, listDishes, setDishAvailability, updateDish } from "../lib/dishes.js";
import { getStats, listReservations, updateReservationStatus } from "../lib/reservations.js";
import { getOrderStats, listOrders, updateOrderStatus, ORDER_STATUSES } from "../lib/orders.js";
import { triggerRevalidate } from "../lib/revalidate.js";

const ALLOWED_STATUS = new Set(["pending", "confirmed", "cancelled"]);

function fieldErrorsFrom(parsed) {
  const fieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export function postLogin(req, res) {
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ ok: false, error: "كلمة السر مش متظبطة على السيرفر. راجع ملف .env" });
  }
  if (!checkPassword(password)) {
    return res.status(401).json({ ok: false, error: "كلمة السر غلط" });
  }
  res.cookie(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_TTL,
  });
  return res.json({ ok: true });
}

export function postLogout(req, res) {
  res.clearCookie(ADMIN_COOKIE, { path: "/" });
  res.json({ ok: true });
}

export function getSession(req, res) {
  res.json({ ok: true, authed: true });
}

export async function getAdminReservations(req, res, next) {
  try {
    const [reservations, stats] = await Promise.all([listReservations(), getStats()]);
    res.json({ ok: true, reservations, stats });
  } catch (error) {
    next(error);
  }
}

export async function patchAdminReservation(req, res, next) {
  try {
    const status = typeof req.body?.status === "string" ? req.body.status : "";
    if (!ALLOWED_STATUS.has(status)) {
      return res.status(422).json({ ok: false, error: "حالة غير معروفة" });
    }
    const reservation = await updateReservationStatus(req.params.id, status);
    if (!reservation) return res.status(404).json({ ok: false, error: "الحجز مش موجود" });
    return res.json({ ok: true, reservation });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminOrders(req, res, next) {
  try {
    const [orders, stats] = await Promise.all([listOrders(), getOrderStats()]);
    res.json({ ok: true, orders, stats });
  } catch (error) {
    next(error);
  }
}

export async function patchAdminOrder(req, res, next) {
  try {
    const status = typeof req.body?.status === "string" ? req.body.status : "";
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(422).json({ ok: false, error: "حالة غير معروفة" });
    }
    const order = await updateOrderStatus(req.params.id, status);
    if (!order) return res.status(404).json({ ok: false, error: "الطلب مش موجود" });
    return res.json({ ok: true, order });
  } catch (error) {
    next(error);
  }
}

export async function getAdminDishes(req, res, next) {
  try {
    const dishes = await listDishes({ includeHidden: true });
    res.json({ ok: true, dishes });
  } catch (error) {
    next(error);
  }
}

export async function postAdminDish(req, res, next) {
  const parsed = dishInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ ok: false, fieldErrors: fieldErrorsFrom(parsed) });
  }
  try {
    const dish = await createDish(parsed.data);
    await triggerRevalidate({ tags: ["dishes"], paths: ["/menu", "/"] });
    return res.status(201).json({ ok: true, dish });
  } catch (error) {
    return next(error);
  }
}

export async function patchAdminDish(req, res, next) {
  try {
    const body = req.body ?? {};
    if (typeof body.available === "boolean" && Object.keys(body).length === 1) {
      const dish = await setDishAvailability(req.params.slug, body.available);
      if (!dish) return res.status(404).json({ ok: false, error: "الطبق مش موجود" });
      await triggerRevalidate({ tags: ["dishes"], paths: ["/menu", "/"] });
      return res.json({ ok: true, dish });
    }
    const parsed = dishInputSchema.safeParse(body);
    if (!parsed.success) {
      return res.status(422).json({ ok: false, fieldErrors: fieldErrorsFrom(parsed) });
    }
    const dish = await updateDish(req.params.slug, parsed.data);
    if (!dish) return res.status(404).json({ ok: false, error: "الطبق مش موجود" });
    await triggerRevalidate({ tags: ["dishes"], paths: ["/menu", "/"] });
    return res.json({ ok: true, dish });
  } catch (error) {
    return next(error);
  }
}

export async function deleteAdminDish(req, res, next) {
  try {
    const deleted = await deleteDish(req.params.slug);
    if (!deleted) return res.status(404).json({ ok: false, error: "الطبق مش موجود" });
    await triggerRevalidate({ tags: ["dishes"], paths: ["/menu", "/"] });
    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
}
