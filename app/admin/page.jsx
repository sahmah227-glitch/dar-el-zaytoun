import { AdminPanel } from "@/components/AdminPanel";
import { AdminLogin } from "@/components/AdminLogin";
import { isAdmin } from "@/lib/auth";
export const dynamic = "force-dynamic";
export const metadata = {
    title: "لوحة الحجوزات",
    robots: { index: false, follow: false },
};
export default async function AdminPage() {
    const authed = await isAdmin();
    return (<div className="min-h-[70svh] pb-24 pt-24 sm:pt-32">
      <div className="shell">{authed ? <AdminPanel /> : <AdminLogin />}</div>
    </div>);
}
