/**
 * بعد أي كتابة في الأدمن بنبلّغ Next إن الكاش بتاع الصفحات العامة بطل.
 * لو المتغيرات مش متظبطة (تطوير محلي) بنتجاهل بهدوء.
 */
export async function triggerRevalidate({ tags = [], paths = [] } = {}) {
  const clientUrl = process.env.CLIENT_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!clientUrl || !secret) return;

  try {
    const response = await fetch(`${clientUrl.replace(/\/$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-revalidate-secret": secret },
      body: JSON.stringify({ tags, paths }),
    });
    if (!response.ok) console.warn("[revalidate] فشل الإبطال:", response.status);
  } catch (error) {
    console.warn("[revalidate] مش قادر أوصل للعميل:", error.message);
  }
}
