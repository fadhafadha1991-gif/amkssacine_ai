// تحقق مشترك من الدفع قبل الموافقة/الإكمال.
// القاعدة: الخادم لا يثق بالعميل، ولا يعتمد على أي رقم يرسله المتصفح
// (السعر، المالك، حالة المعاملة) — كل ذلك يُقرأ من Pi.

import { HttpError } from './http.js';
import { getPayment } from './pi.js';

/**
 * يقرأ الدفع من Pi ويتحقق من: وجوده، مالكه، حالته، مبلغه، والعنصر/النوع.
 * @param {string} paymentId
 * @param {{uid: string}} user
 * @param {{price: number, itemId?: string, kind?: string, txid?: string}} expect
 */
export async function loadPaymentForUser(paymentId, user, expect = {}) {
  const { price, itemId, kind, txid } = expect;

  const result = await getPayment(paymentId);

  if (result.status === 404) {
    throw new HttpError(404, 'unknown_payment', 'الدفع غير موجود لدى Pi.');
  }
  if (!result.ok) {
    throw new HttpError(502, 'pi_unavailable', 'تعذّر قراءة الدفع من Pi. حاول لاحقاً.');
  }
  const payment = result.data;
  if (!payment || typeof payment !== 'object') {
    throw new HttpError(502, 'pi_bad_response', 'رد غير متوقع من Pi عن الدفع.');
  }

  if (payment.user_uid && payment.user_uid !== user.uid) {
    throw new HttpError(403, 'payment_owner_mismatch', 'هذا الدفع لا يخصّ المستخدم الحالي.');
  }
  if (payment.status?.cancelled || payment.status?.user_cancelled) {
    throw new HttpError(409, 'payment_cancelled', 'الدفع ملغى.');
  }
  if (price !== undefined && Number(payment.amount) !== Number(price)) {
    throw new HttpError(409, 'amount_mismatch', 'مبلغ الدفع لا يطابق السعر المعتمد على الخادم.');
  }

  const metadata = payment.metadata && typeof payment.metadata === 'object' ? payment.metadata : {};
  if (itemId !== undefined && metadata.itemId !== undefined && metadata.itemId !== itemId) {
    throw new HttpError(409, 'item_mismatch', 'بيانات الدفع تشير إلى عنصر آخر.');
  }
  if (kind !== undefined && metadata.kind !== undefined && metadata.kind !== kind) {
    throw new HttpError(409, 'kind_mismatch', 'نوع الدفع لا يطابق الطلب.');
  }
  if (txid) {
    const onchain = payment.transaction?.txid;
    if (onchain && String(onchain) !== String(txid)) {
      throw new HttpError(409, 'txid_mismatch', 'معرّف المعاملة لا يطابق معاملة الدفع.');
    }
    if (payment.transaction && payment.transaction.verified === false) {
      throw new HttpError(409, 'tx_unverified', 'معاملة الدفع غير مؤكَّدة على السلسلة.');
    }
  }
  return payment;
}
