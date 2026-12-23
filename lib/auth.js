import crypto from "node:crypto";
import { cookies } from "next/headers";
export const ADMIN_COOKIE = "dz_admin";
export const ADMIN_SESSION_TTL = 1000 * 60 * 60 * 8;
function secret() {
    return process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || "dar-el-zaytoun-dev-secret";
}
function sign(payload) {
    return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}
export function createSessionToken() {
    const expiresAt = Date.now() + ADMIN_SESSION_TTL;
    return `${expiresAt}.${sign(String(expiresAt))}`;
}
export function verifySessionToken(token) {
    if (!token)
        return false;
    const [payload, signature] = token.split(".");
    if (!payload || !signature)
        return false;
    const expected = sign(payload);
    const given = Buffer.from(signature);
    const wanted = Buffer.from(expected);
    if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted))
        return false;
    return Number(payload) > Date.now();
}
export function checkPassword(input) {
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected)
        return false;
    const a = Buffer.from(String(input));
    const b = Buffer.from(expected);
    if (a.length !== b.length)
        return false;
    return crypto.timingSafeEqual(a, b);
}
export async function isAdmin() {
    const store = await cookies();
    return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}
