import { createReservation, getReservationByRef } from "../lib/reservations.js";
import { checkReservationRules, reservationSchema } from "../lib/validation.js";

const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 6;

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

export async function postReservation(req, res, next) {
  try {
    const ip = req.ip || req.socket.remoteAddress || "local";
    if (tooManyAttempts(ip)) {
      return res.status(429).json({
        ok: false,
        error: "محاولات حجز كتير من نفس الجهاز. جرب تاني بعد شوية أو كلمنا على التليفون.",
      });
    }

    const parsed = reservationSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return res.status(422).json({ ok: false, fieldErrors });
    }

    const ruleError = checkReservationRules(parsed.data);
    if (ruleError) {
      return res.status(422).json({ ok: false, fieldErrors: { date: ruleError } });
    }

    const result = await createReservation(parsed.data);
    if (result.duplicate) {
      return res.status(409).json({
        ok: false,
        error: "فيه حجز بنفس الموبايل في نفس الميعاد. كلمنا لو محتاج تعدّل.",
      });
    }

    return res.status(201).json({ ok: true, ref: result.reservation.ref, reservation: result.reservation });
  } catch (error) {
    return next(error);
  }
}

export async function getReservation(req, res, next) {
  try {
    const reservation = await getReservationByRef(String(req.params.ref).toUpperCase());
    if (!reservation) return res.status(404).json({ ok: false, error: "الحجز مش موجود" });
    res.json({ ok: true, reservation });
  } catch (error) {
    next(error);
  }
}
