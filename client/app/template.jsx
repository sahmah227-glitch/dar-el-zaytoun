"use client";
import { usePathname } from "next/navigation";

/** انتقال ناعم بين الصفحات — opacity فقط عشان ميكسرش العناصر الثابتة */
export default function Template({ children }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
