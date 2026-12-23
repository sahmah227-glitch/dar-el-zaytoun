import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * نقطة واحدة لإبطال الكاش عند تعديل بيانات من لوحة الأدمن.
 * الـ API الحقيقي (Express) بيناديها بعد أي كتابة ناجحة، عشان الصفحات
 * اللي بتستخدم ISR تتحدّث فورًا بدل ما تستنى الـ revalidate.
 */
export async function POST(request) {
  const expected = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret");

  if (!expected || given !== expected) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const tags = Array.isArray(body.tags) ? body.tags : [];
  const paths = Array.isArray(body.paths) ? body.paths : [];

  for (const tag of tags) revalidateTag(tag);
  for (const path of paths) revalidatePath(path);

  return NextResponse.json({ ok: true, revalidated: { tags, paths }, at: new Date().toISOString() });
}
