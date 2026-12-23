import { NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_SESSION_TTL, checkPassword, createSessionToken } from "@/lib/auth";
export async function POST(request) {
    const body = await request.json().catch(() => null);
    const password = typeof body?.password === "string" ? body.password : "";
    if (!process.env.ADMIN_PASSWORD) {
        return NextResponse.json({ ok: false, error: "كلمة السر مش متظبطة على السيرفر. راجع ملف .env.local" }, { status: 500 });
    }
    if (!checkPassword(password)) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        return NextResponse.json({ ok: false, error: "كلمة السر غلط" }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set({
        name: ADMIN_COOKIE,
        value: createSessionToken(),
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: Math.floor(ADMIN_SESSION_TTL / 1000),
    });
    return response;
}
