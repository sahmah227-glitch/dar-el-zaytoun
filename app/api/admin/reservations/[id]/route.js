import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { updateReservationStatus } from "@/lib/reservations";

const ALLOWED = new Set(["pending", "confirmed", "cancelled"]);

export async function PATCH(request, context) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "مش مسموح" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = typeof body?.status === "string" ? body.status : "";

  if (!ALLOWED.has(status)) {
    return NextResponse.json({ ok: false, error: "حالة غير معروفة" }, { status: 422 });
  }

  const reservation = await updateReservationStatus(id, status);
  if (!reservation) {
    return NextResponse.json({ ok: false, error: "الحجز مش موجود" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, reservation });
}
