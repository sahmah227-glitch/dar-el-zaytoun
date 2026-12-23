import Link from "next/link";
export default function NotFound() {
    return (<div className="shell flex min-h-[70svh] flex-col items-center justify-center py-24 text-center">
      <p className="font-display text-6xl text-brass">٤٠٤</p>
      <h1 className="mt-4 text-3xl text-espresso">الصفحة دي مش موجودة</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-espresso/60">
        يمكن الرابط قديم أو فيه غلطة. تعالى من الأول، أو شوف المنيو على طول.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-gold">
          الرئيسية
        </Link>
        <Link href="/menu" className="btn-outline">
          المنيو
        </Link>
      </div>
    </div>);
}
