// عميل Pi Platform API (https://api.minepi.com/v2)
// المرجع: https://pi-apps.github.io/pi-sdk-docs/platform/PlatformAPI
//
// - نقاط المستخدم تُصدَّق بـ  Authorization: Bearer <access token>
// - نقاط الخادم تُصدَّق بـ  Authorization: Key <PI_API_KEY>
// المفتاح يبقى على الخادم فقط ولا يظهر في أي رد.

const BASE = 'https://api.minepi.com/v2';
const TIMEOUT_MS = 12_000;

export function serverApiKey() {
  return String(process.env.PI_API_KEY || '').trim();
}

export function hasServerApiKey() {
  return serverApiKey().length > 0;
}

export async function piFetch(path, { method = 'GET', token, key, body } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (key) headers.Authorization = `Key ${key}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    return { status: 0, ok: false, networkError: String(err?.message || err), data: null };
  }

  const text = await response.text().catch(() => '');
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text.slice(0, 500) };
    }
  }
  return { status: response.status, ok: response.ok, data };
}

export const getMe = (accessToken) => piFetch('/me', { token: accessToken });

export const getPayment = (paymentId) =>
  piFetch(`/payments/${encodeURIComponent(paymentId)}`, { key: serverApiKey() });

export const approvePayment = (paymentId) =>
  piFetch(`/payments/${encodeURIComponent(paymentId)}/approve`, {
    method: 'POST',
    key: serverApiKey(),
  });

export const completePayment = (paymentId, txid) =>
  piFetch(`/payments/${encodeURIComponent(paymentId)}/complete`, {
    method: 'POST',
    key: serverApiKey(),
    body: { txid },
  });
