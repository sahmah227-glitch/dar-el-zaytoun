import { getSettings, updateSettings } from "../lib/settings.js";
import { triggerRevalidate } from "../lib/revalidate.js";

export async function getPublicSettings(req, res, next) {
  try {
    res.json({ ok: true, settings: await getSettings() });
  } catch (error) {
    next(error);
  }
}

const PATCHABLE = ["nameAr", "nameEn", "tagline", "shortDescription", "logo", "theme", "phone", "mobile", "email", "social", "address", "hours", "categories", "home", "reservation", "seo"];

export async function patchSettings(req, res, next) {
  try {
    const body = req.body ?? {};
    const patch = {};
    for (const key of PATCHABLE) {
      if (body[key] !== undefined) patch[key] = body[key];
    }
    if (Object.keys(patch).length === 0) {
      return res.status(422).json({ ok: false, error: "مفيش أي حقل للتحديث" });
    }
    const settings = await updateSettings(patch);
    await triggerRevalidate({ tags: ["restaurant-settings"], paths: ["/"] });
    res.json({ ok: true, settings });
  } catch (error) {
    return next(error);
  }
}
