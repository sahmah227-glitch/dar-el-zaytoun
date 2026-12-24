/**
 * After an admin write we tell Next that the public pages are stale.
 * When the variables are missing (local development) we skip it quietly.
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
