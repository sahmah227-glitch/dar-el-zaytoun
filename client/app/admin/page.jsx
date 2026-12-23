import { AdminPanel } from "@/components/AdminPanel";
import { AdminLogin } from "@/components/AdminLogin";
import { cookies } from "next/headers";
import { checkAdminSession } from "@/lib/api";
export const dynamic = "force-dynamic";
export const metadata = {
    title: "لوحة الحجوزات",
    robots: { index: false, follow: false },
};
export default async function AdminPage() {
    const cookieHeader = (await cookies()).getAll().map((item) => `${item.name}=${item.value}`).join("; ");
    const authed = await checkAdminSession(cookieHeader);
    return (<div className="min-h-[70svh] pb-24 pt-24 sm:pt-32">
      <div className="shell">{authed ? <AdminPanel /> : <AdminLogin />}</div>
    </div>);
}
