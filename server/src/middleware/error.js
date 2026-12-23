export function notFound(req, res) {
  res.status(404).json({ ok: false, error: "المسار مش موجود" });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, _next) {
  const status = error.status || 500;
  if (status >= 500) console.error("[api]", error);
  res.status(status).json({
    ok: false,
    error: error.expose ? error.message : "حصل خطأ في السيرفر، جرب تاني",
  });
}
