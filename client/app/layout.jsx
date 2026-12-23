import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ParallaxProvider } from "@/components/Parallax";
import { StoreProvider } from "@/components/StoreProvider";
import { SettingsProvider } from "@/components/SettingsProvider";
import { fetchSettings } from "@/lib/settings";
import { themeStyle } from "@/lib/theme";
export async function generateMetadata() {
    const settings = await fetchSettings();
    return {
        metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
        title: {
            default: settings.seo?.title || `${settings.nameAr} | ${settings.tagline}`,
            template: `%s | ${settings.nameAr}`,
        },
        description: settings.seo?.description || settings.shortDescription,
        keywords: settings.seo?.keywords ?? [],
        openGraph: {
            title: settings.seo?.title || settings.nameAr,
            description: settings.seo?.description || settings.shortDescription,
            locale: "ar_EG",
            type: "website",
            images: [settings.seo?.ogImage || "/images/site/hero.webp"],
        },
    };
}
export const viewport = {
    themeColor: "#241610",
    width: "device-width",
    initialScale: 1,
};
export default async function RootLayout({ children }) {
    const settings = await fetchSettings();
    return (<html lang="ar" dir="rtl" style={themeStyle(settings.theme)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700&family=Noto+Kufi+Arabic:wght@400;700;900&family=Space+Mono:wght@400;700&display=swap" />
      </head>
      <body>
        <StoreProvider>
        <SettingsProvider settings={settings}>
        <a href="#main" className="sr-only rounded-full bg-espresso px-4 py-2 text-espresso focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60]">
          تخطَّ إلى المحتوى
        </a>
        <ParallaxProvider />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        </SettingsProvider>
        </StoreProvider>
      </body>
    </html>);
}
