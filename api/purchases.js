// تحليل طلب الدفع: نوعه (فتح عنصر / دعم كاتب) وسعره المعتمد على الخادم.

import { HttpError, str } from './http.js';
import { findPremiumItem, isValidTipAmount, TIP_AMOUNTS } from './catalog.js';

export function resolvePurchase(body) {
  const rawKind = body.kind === undefined || body.kind === null ? 'unlock' : body.kind;
  if (rawKind !== 'unlock' && rawKind !== 'tip') {
    throw new HttpError(400, 'invalid_kind', 'نوع الدفع غير معروف (unlock أو tip).');
  }

  if (rawKind === 'unlock') {
    const itemId = str(body.itemId, { max: 120, field: 'معرّف العنصر (itemId)' });
    const item = findPremiumItem(itemId);
    if (!item) {
      throw new HttpError(400, 'unknown_item', 'العنصر غير موجود في كتالوج العناصر المدفوعة.');
    }
    return { kind: 'unlock', itemId, price: item.price, title: item.title };
  }

  const storyId = str(body.storyId, { max: 120, field: 'معرّف القصة (storyId)' });
  const author = str(body.author, { max: 60, field: 'اسم الكاتب (author)' });
  const amount = Number(body.amount);
  if (!isValidTipAmount(amount)) {
    throw new HttpError(
      400,
      'invalid_amount',
      `مبلغ الدعم غير مسموح. المبالغ المتاحة: ${TIP_AMOUNTS.join('، ')} Pi.`
    );
  }
  return { kind: 'tip', storyId, author, price: amount, itemId: undefined };
}
