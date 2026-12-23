import { NextResponse } from "next/server";
import { createReservation } from "@/lib/reservations";
import { checkReservationRules, reservationSchema } from "@/lib/validation";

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

export async function POST(request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";

    if (tooManyAttempts(ip)) {
      return NextResponse.json(
        { ok: false, error: "محاولات حجز كتير من نفس الجهاز. جرب تاني بعد شوية أو كلمنا على التليفون." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = reservationSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json({ ok: false, fieldErrors }, { status: 422 });
    }

    const data = parsed.data;
    const ruleError = checkReservationRules(data);
    if (ruleError) {
      return NextResponse.json({ ok: false, fieldErrors: { date: ruleError } }, { status: 422 });
    }

    const result = await createReservation(data);

    if (result.duplicate) {
      return NextResponse.json(
        { ok: false, error: "فيه حجز تاني بنفس الرقم في نفس الميعاد. كلمنا لو محتاج تعدّله." },
        { status: 409 },
      );
    }

    return NextResponse.json({ ok: true, ref: result.reservation.ref }, { status: 201 });
  } catch (error) {
    console.error("reservation error", error);
    return NextResponse.json(
      { ok: false, error: "حصلت مشكلة عند حفظ الحجز. جرب تاني أو كلمنا على التليفون." },
      { status: 500 },
    );
  }
}
