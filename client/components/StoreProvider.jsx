"use client";
import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/lib/store";
import { hydrateCart } from "@/lib/features/cartSlice";
import { hydratePreferences } from "@/lib/features/preferencesSlice";
import { loadPersisted, savePersisted } from "@/lib/persist";

export function StoreProvider({ children }) {
  const storeRef = useRef(null);
  if (!storeRef.current) storeRef.current = makeStore();

  // بنقرأ من localStorage بعد الـ mount بس — عشان مفيش mismatch بين السيرفر والكلاينت
  useEffect(() => {
    const store = storeRef.current;
    const saved = loadPersisted();
    if (saved) {
      store.dispatch(hydrateCart(saved.cart));
      store.dispatch(hydratePreferences(saved.preferences));
    }

    let frame = 0;
    const unsubscribe = store.subscribe(() => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        savePersisted(store.getState());
      });
    });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
