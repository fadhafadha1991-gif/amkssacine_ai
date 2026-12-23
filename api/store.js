// مخزن الاستحقاقات وسجل الدعم — قابل للتبديل.
//
// الافتراضي: في الذاكرة (memory). يصلح للتجربة فقط:
//   • على Vercel تعيش الذاكرة داخل نسخة الدالة، وتضيع عند بدء نسخة جديدة (cold start)
//     أو عند التوزيع على أكثر من نسخة.
//   • الإنتاج يحتاج قاعدة بيانات حقيقية (Postgres / Redis / KV).
//
// للتبديل: نفّذ نفس الواجهة أدناه على قاعدة بياناتك ثم أعد تصدير النسخة الجديدة
// من getStore(). الواجهة:
//   driver                          اسم السواقة ('memory' أو 'file')
//   grant(uid, itemId, info)        منح استحقاق (idempotent)
//   has(uid, itemId)                هل يملك المستخدم العنصر؟
//   list(uid)                       [{ itemId, grantedAt, paymentId, amount }]
//   recordTip(uid, entry)           تسجيل دعم كاتب في السجل (idempotent بالـ paymentId)
//   listTips(uid)                   [{ paymentId, storyId, author, amount, at }]
//   savePayment(id, record)         سجل دفع مكتمل
//   getPayment(id)                  سجل دفع أو null

import fs from 'node:fs';
import path from 'node:path';

function emptyState() {
  return { entitlements: {}, payments: {}, tips: {} };
}

function createStore(state, persist, driver) {
  const save = () => {
    if (persist) persist(state);
  };

  return {
    driver,

    grant(uid, itemId, info = {}) {
      if (!state.entitlements[uid]) state.entitlements[uid] = {};
      const existing = state.entitlements[uid][itemId];
      if (existing) return existing;
      const record = {
        itemId,
        grantedAt: new Date().toISOString(),
        paymentId: info.paymentId ?? null,
        amount: info.amount ?? null,
      };
      state.entitlements[uid][itemId] = record;
      save();
      return record;
    },

    has(uid, itemId) {
      return Boolean(state.entitlements[uid]?.[itemId]);
    },

    list(uid) {
      return Object.values(state.entitlements[uid] || {});
    },

    recordTip(uid, entry = {}) {
      if (!state.tips[uid]) state.tips[uid] = {};
      const key = entry.paymentId || `tip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const existing = state.tips[uid][key];
      if (existing) return existing;
      const record = {
        paymentId: key,
        storyId: entry.storyId ?? null,
        author: entry.author ?? null,
        amount: entry.amount ?? null,
        at: new Date().toISOString(),
      };
      state.tips[uid][key] = record;
      save();
      return record;
    },

    listTips(uid) {
      return Object.values(state.tips[uid] || {});
    },

    savePayment(paymentId, record) {
      state.payments[paymentId] = { ...record, savedAt: new Date().toISOString() };
      save();
      return state.payments[paymentId];
    },

    getPayment(paymentId) {
      return state.payments[paymentId] || null;
    },

    _state: state,
  };
}

export function createMemoryStore() {
  return createStore(emptyState(), null, 'memory');
}

export function createFileStore(filePath) {
  const resolved = path.resolve(filePath);
  let state = emptyState();
  try {
    const parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    if (parsed && typeof parsed === 'object') {
      state = {
        entitlements: parsed.entitlements || {},
        payments: parsed.payments || {},
        tips: parsed.tips || {},
      };
    }
  } catch {
    // ملف غير موجود أو تالف: نبدأ فارغين.
  }
  const persist = (next) => {
    try {
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
      const tmp = `${resolved}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8');
      fs.renameSync(tmp, resolved);
    } catch (err) {
      console.error('[amkssacineai] فشل حفظ المخزن:', err?.message || err);
    }
  };
  return createStore(state, persist, 'file');
}

export function getStore() {
  if (!globalThis.__amkssacineaiStore) {
    const driver = String(process.env.STORE_DRIVER || 'memory').trim().toLowerCase();
    if (driver === 'file') {
      const file = process.env.STORE_FILE || '/tmp/amkssacineai-store.json';
      globalThis.__amkssacineaiStore = createFileStore(file);
    } else {
      globalThis.__amkssacineaiStore = createMemoryStore();
    }
  }
  return globalThis.__amkssacineaiStore;
}

// للاختبارات فقط: يفرّغ النسخة المخزّنة عالمياً.
export function __resetStoreForTests() {
  globalThis.__amkssacineaiStore = undefined;
}
