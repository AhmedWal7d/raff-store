export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    if (details) this.details = details;
  }
  static badRequest(message = 'طلب غير صالح', details) { return new ApiError(400, message, details); }
  static unauthorized(message = 'سجّل الدخول الأول') { return new ApiError(401, message); }
  static forbidden(message = 'مش مسموح بالعملية دي') { return new ApiError(403, message); }
  static notFound(message = 'العنصر غير موجود') { return new ApiError(404, message); }
  static conflict(message = 'العنصر موجود بالفعل') { return new ApiError(409, message); }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const toInt = (value, fallback = null) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const clean = (value, max = 500) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
