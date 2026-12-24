import { restaurant, hoursGroups, categories } from "@/data/restaurant";

/** Normalises settings coming from the API into the shape components expect */
function normalize(settings) {
  return {
    ...restaurant,
    ...settings,
    story: settings.home?.story ?? restaurant.story,
    features: settings.home?.features ?? restaurant.features,
    policies: settings.home?.policies ?? restaurant.policies,
    heroImage: settings.home?.heroImage ?? "/images/site/hero.webp",
    aboutImage: settings.home?.aboutImage ?? "/images/site/about.webp",
    hours: Array.isArray(settings.hours) && settings.hours.length > 0 ? settings.hours : hoursGroups,
    categories: Array.isArray(settings.categories) && settings.categories.length > 0 ? settings.categories : categories,
  };
}

/** Settings come from the API; when it is down we fall back to the defaults so the page still renders */
export async function fetchSettings() {
  const url = `${process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/settings`;
  try {
    const response = await fetch(url, { next: { revalidate: 300, tags: ["restaurant-settings"] } });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const data = await response.json();
    if (!data?.settings) throw new Error("empty settings");
    return normalize(data.settings);
  } catch (error) {
    console.warn("[settings] بنستخدم الإعدادات الافتراضية:", error.message);
    return {
      ...restaurant,
      hours: hoursGroups,
      categories,
      home: {
        heroTitle: restaurant.nameAr,
        heroSubtitle: restaurant.shortDescription,
        heroImage: "/images/site/hero.webp",
        aboutImage: "/images/site/about.webp",
        story: restaurant.story,
        features: restaurant.features,
        policies: restaurant.policies,
      },
      theme: { background: "#0C0B0A", surface: "#141312", text: "#F3EFE7", accent: "#F2542D", accentSoft: "#F09A72" },
    };
  }
}
