import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getStats, listReservations } from "@/lib/reservations";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "مش مسموح" }, { status: 401 });
  }
  const [reservations, stats] = await Promise.all([listReservations(), getStats()]);
  return NextResponse.json({ ok: true, reservations, stats });
}
