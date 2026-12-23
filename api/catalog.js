// كتالوج العناصر المدفوعة على الخادم + مبالغ الدعم.
//
// الخادم هو مرجع السعر: العميل يرسل itemId فقط، والخادم يتحقق من
// المبلغ المسجَّل في الدفع لدى Pi مقابل السعر هنا. لا نثق بسعر يأتي من المتصفح.
//
// ملاحظة: الأسعار مكرّرة أيضاً في assets/app.js (الواجهة الثابتة لا تستورد وحدات).
// إن غيّرت سعراً هنا، غيّره هناك أيضاً. في الإنتاج الأفضل مصدر واحد (API للكتالوج).

export const PREMIUM_ITEMS = {
  'sample-story-garden': { price: 1, title: 'مقهى الحديقة' },
  'sample-clip-sunset': { price: 0.5, title: 'غروب المدينة' },
};

// مبالغ «دعم الكاتب» المسموح بها (Pi). مبالغ ثابتة يختار منها القارئ.
export const TIP_AMOUNTS = [0.5, 1, 2, 5];

export function findPremiumItem(itemId) {
  if (typeof itemId !== 'string') return null;
  const entry = PREMIUM_ITEMS[itemId];
  if (!entry) return null;
  return { itemId, ...entry };
}

export function premiumItemIds() {
  return Object.keys(PREMIUM_ITEMS);
}

export function isValidTipAmount(amount) {
  return TIP_AMOUNTS.includes(Number(amount));
}
