"use client";
import { usePathname } from "next/navigation";

/** Soft page transition: opacity only, so fixed elements keep working */
export default function Template({ children }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
