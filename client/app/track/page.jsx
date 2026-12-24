import { OrderTrackForm } from "@/components/OrderTrackForm";
import { fetchSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "تتبّع الطلب",
  description: "اكتب كود الطلب وشوف حالته الحالية: جديد، بيتحضر، خرج للتوصيل، أو اتسلّم.",
};

export default async function TrackPage() {
  const restaurant = await fetchSettings();

  return (
    <div className="pb-28 pt-24 sm:pb-6 sm:pt-32">
      <div className="shell max-w-2xl">
        <header>
          <p className="eyebrow-ar">تتبّع</p>
          <h1 className="mt-2 text-4xl text-espresso sm:text-5xl">فين طلبك؟</h1>
          <p className="mt-4 text-base leading-relaxed text-espresso/65">
            اكتب كود الطلب اللي ظهرلك بعد التأكيد، وهنعرضلك حالته الحالية على طول.
          </p>
        </header>

        <div className="mt-8">
          <OrderTrackForm />
        </div>

        <p className="mt-4 text-xs leading-relaxed text-espresso/45">
          مش لاقي الكود؟ كلمنا على <span className="num">{restaurant.phone.display}</span> وقولنا اسمك ورقمك.
        </p>
      </div>
    </div>
  );
}
