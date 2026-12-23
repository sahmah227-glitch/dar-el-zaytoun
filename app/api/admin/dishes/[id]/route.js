import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteDish, dishInputSchema, setDishAvailability, updateDish } from "@/lib/dishes";

export async function PATCH(request, context) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "مش مسموح" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);

  // تبديل الإظهار / الإخفاء
  if (body && typeof body.available === "boolean" && Object.keys(body).length === 1) {
    const dish = await setDishAvailability(id, body.available);
    if (!dish) return NextResponse.json({ ok: false, error: "الطبق مش موجود" }, { status: 404 });
    return NextResponse.json({ ok: true, dish });
  }

  const parsed = dishInputSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, fieldErrors }, { status: 422 });
  }

  const dish = await updateDish(id, parsed.data);
  if (!dish) return NextResponse.json({ ok: false, error: "الطبق مش موجود" }, { status: 404 });
  return NextResponse.json({ ok: true, dish });
}

export async function DELETE(_request, context) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "مش مسموح" }, { status: 401 });
  }
  const { id } = await context.params;
  const deleted = await deleteDish(id);
  if (!deleted) return NextResponse.json({ ok: false, error: "الطبق مش موجود" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
