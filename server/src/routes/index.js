import { Router } from "express";
import { getDishBySlug, getDishes } from "../controllers/dishes.controller.js";
import { getReservation, postReservation } from "../controllers/reservations.controller.js";
import { getOrder, postOrder } from "../controllers/orders.controller.js";
import {
  deleteAdminDish,
  getAdminDishes,
  getAdminOrders,
  getAdminReservations,
  getSession,
  patchAdminDish,
  patchAdminOrder,
  patchAdminReservation,
  postAdminDish,
  postLogin,
  postLogout,
} from "../controllers/admin.controller.js";
import { getPublicSettings, patchSettings } from "../controllers/settings.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/settings", getPublicSettings);
router.get("/dishes", getDishes);
router.get("/dishes/:slug", getDishBySlug);
router.post("/reservations", postReservation);
router.get("/reservations/:ref", getReservation);
router.post("/orders", postOrder);
router.get("/orders/:ref", getOrder);

router.post("/admin/login", postLogin);
router.post("/admin/logout", postLogout);

router.get("/admin/session", requireAdmin, getSession);
router.patch("/admin/settings", requireAdmin, patchSettings);
router.get("/admin/reservations", requireAdmin, getAdminReservations);
router.patch("/admin/reservations/:id", requireAdmin, patchAdminReservation);
router.get("/admin/orders", requireAdmin, getAdminOrders);
router.patch("/admin/orders/:id", requireAdmin, patchAdminOrder);
router.get("/admin/dishes", requireAdmin, getAdminDishes);
router.post("/admin/dishes", requireAdmin, postAdminDish);
router.patch("/admin/dishes/:slug", requireAdmin, patchAdminDish);
router.delete("/admin/dishes/:slug", requireAdmin, deleteAdminDish);

export default router;
