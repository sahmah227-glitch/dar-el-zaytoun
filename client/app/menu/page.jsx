import { MenuBrowser } from "@/components/MenuBrowser";
import { MobileReserveBar } from "@/components/MobileReserveBar";
import { fetchDishes } from "@/lib/api";
import { fetchSettings } from "@/lib/settings";
export const revalidate = 300;
export const metadata = {
    title: "المنيو",
    description: "منيو دار الزيتون: مقبلات، أطباق رئيسية، مشويات على الفحم، حلويات ومشروبات.",
};
export default async function MenuPage() {
    const restaurant = await fetchSettings();
    const dishes = await fetchDishes();
    return (<div className="pb-36 pt-24 sm:pb-10 sm:pt-32">
      <div className="shell">
        <header className="max-w-2xl">
          <p className="eyebrow-ar">المنيو</p>
          <h1 className="mt-2 text-4xl text-espresso sm:text-5xl">كل حاجة بنعملها</h1>
          <p className="mt-4 text-base leading-relaxed text-espresso/65">
            من المقبلات للمشروبات، كل طبق بيتحضّر في المطبخ من الصفر. الأسعار بالجنيه المصري، والخدمة
            متضمنة.
          </p>
        </header>

        <div className="mt-10">
          <MenuBrowser dishes={dishes} categories={restaurant.categories}/>
        </div>
      </div>
      <MobileReserveBar />
    </div>);
}
