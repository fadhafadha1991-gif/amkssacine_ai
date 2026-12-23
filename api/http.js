// أدوات HTTP صغيرة مشتركة بين دوال api/*.js
// تعمل مع Vercel (req.body محلول مسبقاً) ومع dev-server المحلي (تيار خام).

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(payload);
}

export function ok(res, body = {}) {
  sendJson(res, 200, { ok: true, ...body });
}

export function fail(res, status, code, message, extra = {}) {
  sendJson(res, status, { ok: false, error: { code, message, ...extra } });
}

export function handleError(res, err) {
  if (err instanceof HttpError) {
    fail(res, err.status, err.code, err.message);
    return;
  }
  // لا نكشف تفاصيل داخلية للعميل.
  console.error('[amkssacineai] unhandled error:', err && err.stack ? err.stack : err);
  fail(res, 500, 'server_error', 'خطأ غير متوقع في الخادم.');
}

export function requireMethod(req, res, method) {
  const actual = String(req.method || 'GET').toUpperCase();
  if (actual !== method) {
    fail(res, 405, 'method_not_allowed', `هذه النقطة تقبل ${method} فقط.`);
    return false;
  }
  return true;
}

export function bearerToken(req) {
  const raw = req.headers?.authorization ?? req.headers?.Authorization ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(String(raw).trim());
  return match ? match[1].trim() : null;
}

async function readRaw(req, limit = 64 * 1024) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, 'payload_too_large', 'حجم الطلب كبير جداً.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const raw = await readRaw(req);
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('not an object');
    }
    return parsed;
  } catch {
    throw new HttpError(400, 'bad_json', 'صيغة الطلب غير صحيحة (JSON).');
  }
}

export function str(value, { max = 400, field = 'الحقل' } = {}) {
  if (typeof value !== 'string') throw new HttpError(400, 'invalid_field', `${field} مطلوب كنص.`);
  const trimmed = value.trim();
  if (!trimmed) throw new HttpError(400, 'invalid_field', `${field} مطلوب.`);
  if (trimmed.length > max) throw new HttpError(400, 'invalid_field', `${field} أطول من الحد المسموح.`);
  return trimmed;
}
