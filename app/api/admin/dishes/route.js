import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { createDish, dishInputSchema, listDishes } from "@/lib/dishes";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "مش مسموح" }, { status: 401 });
  }
  const dishes = await listDishes({ includeHidden: true });
  return NextResponse.json({ ok: true, dishes });
}

export async function POST(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "مش مسموح" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = dishInputSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, fieldErrors }, { status: 422 });
  }

  try {
    const dish = await createDish(parsed.data);
    return NextResponse.json({ ok: true, dish }, { status: 201 });
  } catch (error) {
    console.error("create dish", error);
    return NextResponse.json({ ok: false, error: "مش قادر أضيف الطبق" }, { status: 500 });
  }
}
