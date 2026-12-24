import { CheckoutForm } from "@/components/CheckoutForm";
import { fetchSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "إتمام الطلب",
  description: "راجع أصنافك، اكتب بياناتك، واختار توصيل أو استلام من الفرع. الدفع كاش عند الاستلام.",
};

export default async function CheckoutPage() {
  const restaurant = await fetchSettings();

  return (
    <div className="pb-28 pt-24 sm:pb-6 sm:pt-32">
      <div className="shell">
        <header className="max-w-xl">
          <p className="eyebrow-ar">الطلب</p>
          <h1 className="mt-2 text-4xl text-espresso sm:text-5xl">كمّل طلبك</h1>
          <p className="mt-4 text-base leading-relaxed text-espresso/65">
            راجع أصنافك، اكتب بياناتك، واختار توصيل ولا استلام. بنأكد الطلب بالتليفون، والدفع كاش عند
            الاستلام.
          </p>
        </header>

        <div className="mt-8">
          <CheckoutForm phoneDisplay={restaurant.phone.display} />
        </div>
      </div>
    </div>
  );
}
