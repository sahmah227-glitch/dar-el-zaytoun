import { createOrder, getOrderByRef } from "../lib/orders.js";
import { orderSchema } from "../lib/validation.js";

const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function tooManyAttempts(key) {
  const now = Date.now();
  const bucket = attempts.get(key);
  if (!bucket || bucket.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > MAX_ATTEMPTS;
}

export async function postOrder(req, res, next) {
  try {
    const ip = req.ip || req.socket.remoteAddress || "local";
    if (tooManyAttempts(ip)) {
      return res.status(429).json({
        ok: false,
        error: "محاولات طلب كتير من نفس الجهاز. جرب تاني بعد شوية أو كلمنا على التليفون.",
      });
    }

    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return res.status(422).json({ ok: false, fieldErrors });
    }

    const result = await createOrder(parsed.data);
    if (result.missing) {
      return res.status(422).json({
        ok: false,
        error: "فيه أصناف مش متاحة دلوقتي. راجع السلة وحاول تاني.",
      });
    }

    return res.status(201).json({ ok: true, ref: result.order.ref, order: result.order });
  } catch (error) {
    return next(error);
  }
}

export async function getOrder(req, res, next) {
  try {
    const order = await getOrderByRef(String(req.params.ref).toUpperCase());
    if (!order) return res.status(404).json({ ok: false, error: "الطلب مش موجود" });
    res.json({ ok: true, order });
  } catch (error) {
    next(error);
  }
}
