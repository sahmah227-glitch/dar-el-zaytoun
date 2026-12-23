import { getDish, listDishes } from "../lib/dishes.js";

export async function getDishes(req, res, next) {
  try {
    const { category } = req.query;
    let dishes = await listDishes();
    if (category && typeof category === "string") {
      dishes = dishes.filter((dish) => dish.category === category);
    }
    res.json({ ok: true, dishes });
  } catch (error) {
    next(error);
  }
}

export async function getDishBySlug(req, res, next) {
  try {
    const dish = await getDish(req.params.slug);
    if (!dish) return res.status(404).json({ ok: false, error: "الطبق مش موجود" });
    res.json({ ok: true, dish });
  } catch (error) {
    next(error);
  }
}
