// التحقق من هوية المستخدم لكل نقطة محمية.
//
// المسار الحقيقي: رمز Pi (access token) → GET https://api.minepi.com/v2/me
// لا نثق أبداً ببيانات المستخدم القادمة من المتصفح.

import { HttpError, bearerToken } from './http.js';
import { getMe } from './pi.js';

export async function requireUser(req) {
  const token = bearerToken(req);
  if (!token) {
    throw new HttpError(401, 'missing_token', 'الطلب لا يحمل رمز دخول (Authorization: Bearer).');
  }

  const result = await getMe(token);
  if (result.status === 401 || result.status === 403) {
    throw new HttpError(401, 'invalid_token', 'رمز الدخول مرفوض من Pi.');
  }
  if (!result.ok) {
    throw new HttpError(502, 'pi_unavailable', 'تعذّر التحقق من رمز الدخول لدى Pi. حاول لاحقاً.');
  }
  const uid = result.data?.uid;
  if (typeof uid !== 'string' || !uid) {
    throw new HttpError(502, 'pi_bad_response', 'رد غير متوقع من Pi عند التحقق من الرمز.');
  }
  const scopes = Array.isArray(result.data?.credentials?.scopes)
    ? result.data.credentials.scopes
    : [];
  return {
    uid,
    username: typeof result.data.username === 'string' ? result.data.username : null,
    scopes,
    token,
  };
}
