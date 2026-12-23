import Link from "next/link";
import { HoursList } from "@/components/HoursList";
import { MapEmbed } from "@/components/MapEmbed";
import { fetchSettings } from "@/lib/settings";
export const metadata = {
    title: "تواصل معنا",
    description: "عنوان دار الزيتون في المعادي، أرقام التليفون، مواعيد العمل، والخريطة.",
};
const MAP_EMBED = "https://maps.google.com/maps?q=29.9602,31.2569&z=16&hl=ar&output=embed";
export default async function ContactPage() {
    const restaurant = await fetchSettings();
    return (<div className="pb-28 pt-24 sm:pb-6 sm:pt-32">
      <div className="shell">
        <header className="max-w-2xl">
          <p className="eyebrow-ar">تواصل</p>
          <h1 className="mt-2 text-4xl text-espresso sm:text-5xl">تعالى نقعد مع بعض</h1>
          <p className="mt-4 text-base leading-relaxed text-espresso/65">
            إحنا في قلب المعادي، على بعد دقايق من المترو. لو محتاج تعرف حاجة عن الحجز أو المناسبات، كلمنا
            على التليفون أو ابعتلنا رسالة.
          </p>
        </header>

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-4">
            <div className="card p-6">
              <h2 className="text-lg text-espresso">العنوان</h2>
              <p className="mt-2 text-sm leading-relaxed text-espresso/70">
                {restaurant.address.line1}
                <br />
                {restaurant.address.line2}
              </p>
              <a href={restaurant.address.directionsUrl} target="_blank" rel="noreferrer noopener" className="btn-outline mt-4 w-full">
                الاتجاهات على الخريطة
              </a>
            </div>

            <div className="card p-6">
              <h2 className="text-lg text-espresso">التليفون والواتساب</h2>
              <ul className="mt-3 space-y-3 text-sm">
                <li className="flex items-center justify-between gap-3">
                  <span className="text-espresso/55">المطعم</span>
                  <a href={`tel:${restaurant.phone.tel}`} className="num font-semibold text-espresso">
                    {restaurant.phone.display}
                  </a>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-espresso/55">موبايل</span>
                  <a href={`tel:${restaurant.mobile.tel}`} className="num font-semibold text-espresso">
                    {restaurant.mobile.display}
                  </a>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-espresso/55">واتساب</span>
                  <a href={`https://wa.me/${restaurant.mobile.whatsapp}`} target="_blank" rel="noreferrer noopener" className="font-semibold text-espresso">
                    ابعتلنا رسالة
                  </a>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="text-espresso/55">إيميل</span>
                  <a href={`mailto:${restaurant.email}`} className="font-semibold text-espresso">
                    {restaurant.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="card p-6">
              <h2 className="text-lg text-espresso">مواعيد العمل</h2>
              <div className="mt-4">
                <HoursList groups={restaurant.hours} />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-espresso/50">
                آخر أوردر قبل الإغلاق بنص ساعة. في رمضان المواعيد بتتغير — بنعلنها على الصفحة الرئيسية.
              </p>
            </div>

            <Link href="/reserve" className="btn-gold w-full">
              احجز طاولة أونلاين
            </Link>
          </div>

          <div className="space-y-5 lg:sticky lg:top-24 self-start">
          <MapEmbed lat={restaurant.address.lat} lng={restaurant.address.lng} zoom={16} title="خريطة موقع دار الزيتون" address={restaurant.address.full} directionsUrl={restaurant.address.directionsUrl}/>
          <div className="card mt-5 p-6">
            <h2 className="text-lg text-espresso">الوصول والباركنج</h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-espresso/70">
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"/><span>٥ دقايق مشي من محطة مترو المعادي.</span></li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"/><span>باركنج في الشارع الجانبي، وفيه جراج خاص بعد الساعة ٧ مساءً.</span></li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"/><span>لو جاي أوبر أو تاكسي، قول «شارع ٩، المعادي» وهتلاقينا على الناصية.</span></li>
            </ul>
          </div>
          </div>

        </div>
      </div>
    </div>);
}
