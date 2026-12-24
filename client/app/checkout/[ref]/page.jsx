import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchOrder } from "@/lib/api";
import { fetchSettings } from "@/lib/settings";
import { formatPhone } from "@/lib/format";
import { orderStatusMeta, orderSteps, orderTypeLabel } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { ref } = await params;
  return { title: `طلب ${ref}` };
}

export default async function OrderPage({ params }) {
  const { ref } = await params;
  const [order, restaurant] = await Promise.all([fetchOrder(ref), fetchSettings()]);

  if (!order) notFound();

  const status = orderStatusMeta(order.status, order.type);
  const steps = orderSteps(order.type);
  const currentIndex = steps.findIndex((step) => step.id === order.status);
  const cancelled = order.status === "cancelled";

  return (
    <div className="pb-28 pt-24 sm:pb-6 sm:pt-32">
      <div className="shell max-w-3xl">
        <header>
          <p className="eyebrow-ar">طلبك</p>
          <h1 className="mt-2 text-3xl text-espresso sm:text-4xl">طلب {order.ref}</h1>
          <p className="mt-3 text-sm leading-relaxed text-espresso/65">
            {cancelled ? status.hint : "بنحدّث الحالة هنا أول بأول. احتفظ بكود الطلب عشان تتابعه في أي وقت."}
          </p>
        </header>

        <div className="card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-espresso/50">الحالة الحالية</p>
              <p className="mt-1 text-xl text-espresso">{status.label}</p>
              <p className="mt-1 text-sm text-espresso/60">{status.hint}</p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
          </div>

          {!cancelled ? (
            <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {steps.map((step, index) => {
                const done = currentIndex >= index;
                return (
                  <li key={step.id} className="text-center">
                    <span
                      className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${
                        done ? "bg-gold text-espresso" : "border border-espresso/20 text-espresso/40"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className={`mt-2 block text-xs font-semibold ${done ? "text-espresso" : "text-espresso/40"}`}>
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : null}
        </div>

        <div className="card mt-4 p-6">
          <h2 className="text-lg text-espresso">تفاصيل الطلب</h2>
          <ul className="mt-4 space-y-2.5">
            {order.items.map((item) => (
              <li key={item.dishId} className="flex items-center justify-between gap-3 border-b border-espresso/10 pb-2.5 last:border-0 last:pb-0">
                <span className="text-sm text-espresso">
                  {item.nameAr} <span className="num text-xs text-espresso/50">× {item.qty}</span>
                </span>
                <span className="num text-sm font-bold text-bark">{item.price * item.qty} ج.م</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-espresso/10 pt-3">
            <span className="text-sm text-espresso/60">الإجمالي (كاش عند الاستلام)</span>
            <span className="num text-lg font-bold text-bark">{order.total} ج.م</span>
          </div>
        </div>

        <div className="card mt-4 p-6">
          <h2 className="text-lg text-espresso">بيانات الطلب</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-espresso/45">الاسم</dt>
              <dd className="mt-0.5 text-espresso/75">{order.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-espresso/45">الموبايل</dt>
              <dd className="num mt-0.5 text-espresso/75">{formatPhone(order.phone)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-espresso/45">الاستلام</dt>
              <dd className="mt-0.5 text-espresso/75">{orderTypeLabel(order.type)}</dd>
            </div>
            {order.type === "delivery" ? (
              <div>
                <dt className="text-xs font-semibold text-espresso/45">العنوان</dt>
                <dd className="mt-0.5 text-espresso/75">{order.address}</dd>
              </div>
            ) : (
              <div>
                <dt className="text-xs font-semibold text-espresso/45">الفرع</dt>
                <dd className="mt-0.5 text-espresso/75">{restaurant.address.full}</dd>
              </div>
            )}
            {order.notes ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-espresso/45">ملاحظات</dt>
                <dd className="mt-0.5 text-espresso/75">{order.notes}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/menu" className="btn-dark px-5 py-2.5 text-sm">
            أطلب حاجة كمان
          </Link>
          <Link href="/track" className="rounded-full border border-espresso/20 px-5 py-2.5 text-sm font-bold text-espresso/70">
            تتبّع طلب تاني
          </Link>
          <a href={`tel:${restaurant.phone.tel}`} className="num text-sm text-espresso/60">
            {restaurant.phone.display}
          </a>
        </div>
      </div>
    </div>
  );
}
