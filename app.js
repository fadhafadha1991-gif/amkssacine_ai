/* ===========================================================
   amkssacineai — منطق الواجهة
   تطبيق صفحة واحدة، بلا خطوة بناء، بلا مكتبات خارجية.
   التخزين المحلي (localStorage) للتجربة فقط — مذكور صراحة في الواجهة.
   =========================================================== */

const PI_SDK_VERSION = '2.0';
const WPM = 200; // سرعة القراءة المستخدمة في حساب وقت القراءة
const MAX_QUIZ_QUESTIONS = 4;
const MAX_QUIZ_OPTIONS = 4;
const TIP_AMOUNTS = [0.5, 1, 2, 5];

const LS = {
  stories: 'amkssacineai.v1.stories',
  clips: 'amkssacineai.v1.clips',
  favs: 'amkssacineai.v1.favourites',
  history: 'amkssacineai.v1.history',
  streak: 'amkssacineai.v1.streak',
  sandbox: 'amkssacineai.v1.sandbox',
  session: 'amkssacineai.v1.session',
};

/* ---------- عناصر نموذجية (من صاحب التطبيق، للعرض فقط) ---------- */

const SAMPLE_ITEMS = [
  {
    id: 'sample-story-garden',
    type: 'story',
    title: 'مقهى الحديقة',
    author: 'amkssa',
    sample: true,
    premium: true,
    price: 1,
    hue: 30,
    description:
      'عنصر نموذجي للعرض. قصة قصيرة عن مقهى صغير يفتح أبوابه قبل الفجر في مراكش، وعن الرجل الذي يعرف زبائنه بأسمائهم.',
    body: [
      'يفتح المقهى أبوابه قبل الفجر بنصف ساعة، حين تكون المدينة قد استسلمت للنوم ولم تستيقظ بعد. يضع الحاج عمر الكرسي الأول عند الرصيف، ويمسح الطاولة بخرقة زرقاء، ثم يجلس وينتظر.',
      'أول من يصل هو صاحب المخبز المجاور، يضع كيس الخبز الساخن على الطاولة ويقول كل صباح الجملة نفسها: «الليلة كانت باردة». ويجيب عمر كل صباح بالجملة نفسها: «غداً أدفأ».',
      'ثم يأتي الشاب الذي يعمل في الفندق، ويجلس في الزاوية، ويكتب في دفتر صغير. لا يطلب إلا قهوة واحدة، ويشربها ببطء حتى تبرد، كأنه يؤجل لحظة الرحيل.',
      'قال لي عمر مرة إنه يعرف كل زبون باسمه، وأن أحداً لا يعرف اسمه. ضحك وقال: «هذا أفضل. اللي يعرف اسمك يبدأ يسألك أسئلة».',
      'عند السابعة تفتح الحديقة أبوابها، ويمرّ الأطفال في طريقهم إلى المدرسة، فيصير الرصيف ضجيجاً. حينها ينهض عمر ويبدأ يومه الحقيقي.',
    ].join('\n\n'),
    quiz: [
      {
        q: 'من أول من يصل إلى المقهى في القصة؟',
        options: ['صاحب المخبز المجاور', 'الشاب الذي يعمل في الفندق', 'الأطفال'],
        correct: 0,
      },
      {
        q: 'ماذا قال عمر عن معرفة الناس باسمه؟',
        options: ['أنه يتمنى أن يعرفه الجميع', 'أنه لا أحد يعرف اسمه وهذا أفضل', 'أن اسمه مكتوب على اللافتة'],
        correct: 1,
      },
    ],
  },
  {
    id: 'sample-story-sea',
    type: 'story',
    title: 'صوت البحر',
    author: 'amkssa',
    sample: true,
    premium: false,
    hue: 200,
    description:
      'عنصر نموذجي للعرض. قصة قصيرة عن ولد من الصويرة يتعلّم أن الأمواج ليست عدواً.',
    body: [
      'في الصويرة، يبدأ البحر قبل المدينة. تسمعه من فراشك قبل أن تفتح النافذة، صوتاً واحداً طويلاً ثم صمتاً قصيراً ثم صوتاً آخر.',
      'كان خالي يقول إن البحر يتنفس. كنت أصدقه لأن الصوت يشبه تنفس إنسان نائم، هادئ ثم ثقيل ثم هادئ.',
      'في السادسة خذني إلى الشاطئ وقال: «لا تدير ظهرك للموج». لم أفهم، لكنني حفظت الجملة. بعد سنين فهمت أنه كان يتكلم عن أشياء أخرى.',
      'اليوم، حين أزور المدينة، أجلس على الحجر نفسه وأنتظر الموجة نفسها. لا تأتي كما كانت، لكنها تأتي.',
    ].join('\n\n'),
    quiz: [
      {
        q: 'في أي مدينة تجري القصة؟',
        options: ['الصويرة', 'طنجة', 'أكادير'],
        correct: 0,
      },
      {
        q: 'ماذا قال الخال عن البحر؟',
        options: ['إنه خطر', 'إنه يتنفس', 'إنه بارد في الشتاء'],
        correct: 1,
      },
      {
        q: 'ما الجملة التي حفظها الراوي؟',
        options: ['لا تدير ظهرك للموج', 'لا تسبح بعيداً', 'لا تعُد متأخراً'],
        correct: 0,
      },
    ],
  },
  {
    id: 'sample-story-road',
    type: 'story',
    title: 'طريق العودة',
    author: 'amkssa',
    sample: true,
    premium: false,
    hue: 12,
    description:
      'عنصر نموذجي للعرض. مشهد واحد في سيارة أجرة بين مراكش وتحناوت، وحديث لا يُنسى.',
    body: [
      'قال السائق إنه يقطع هذا الطريق أربع مرات في اليوم، وأنه يعرف كل منحدر فيه كما يعرف أصابع يده. سألته: «ألا تتعب؟». قال: «التعب يجيء في المساء، وأنا في البيت في المساء».',
      'مررنا بوادٍ جاف، ثم بقرية بيوتها بلون الطين. رفع يده وقال: «هنا وُلدت». لم يبطئ، ولم يزد شيئاً.',
      'بعد تلت ساعة، سألني: «وأنت، إلى أين تعود؟». لم أجد جواباً سريعاً، فقلت: «إلى العمل». ضحك وقال: «هذا ليس مكاناً، هذا شيء تفعله».',
    ].join('\n\n'),
    quiz: [],
  },
  {
    id: 'sample-clip-sunset',
    type: 'clip',
    title: 'غروب المدينة',
    author: 'amkssa',
    sample: true,
    premium: true,
    price: 0.5,
    hue: 340,
    src: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    description:
      'عنصر نموذجي للعرض. مقطع فيديو تجريبي حر (Big Buck Bunny — Blender Foundation) لعرض طريقة تشغيل مقاطع يوتيوب داخل التطبيق.',
  },
];

/* ---------- الحالة ---------- */

const S = {
  config: null,
  configError: null,
  session: null,
  piAvailable: false,
  piReady: false,
  piError: null,
  items: [],
  unlocked: new Set(),
  favs: [],
  history: [],
  streak: { day: null, count: 0 },
  ledger: { count: 0, total: 0 },
  filter: 'all',
  addMode: 'story',
  quizDraft: [],
  storyDraft: { title: '', body: '', cover: '' },
  answers: {},
  quizResult: null,
  speaking: false,
  busy: false,
  pendingIncomplete: [],
};

/* ---------- أدوات ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

const ltr = (value) => `<span class="ltr">${esc(value)}</span>`;

// عزل اتجاهي داخل نص عادي (لرسائل التنبيه)
const ltrText = (value) => `\u2066${String(value)}\u2069`;

function safeUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.href;
  } catch {
    return null;
  }
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function countWords(text) {
  const clean = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return 0;
  return clean.split(' ').filter(Boolean).length;
}

function readingMinutes(words) {
  return Math.max(1, Math.ceil(words / WPM));
}

function pluralAr(n, forms) {
  // forms: [مفرد, مثنى, جمع 3-10, 11+]
  if (n === 1) return forms[0];
  if (n === 2) return forms[1];
  if (n >= 3 && n <= 10) return forms[2];
  return forms[3];
}

function dayKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

function toast(message, kind = '') {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.className = `toast ${kind}`.trim();
  el.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    el.hidden = true;
  }, 4200);
}

/* ---------- الكتالوج ---------- */

function userStories() {
  const list = readLocal(LS.stories, []);
  return Array.isArray(list) ? list : [];
}

function userClips() {
  const list = readLocal(LS.clips, []);
  return Array.isArray(list) ? list : [];
}

function allItems() {
  const mine = [...userClips(), ...userStories()].map((item) => ({ ...item, mine: true }));
  mine.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return [...mine, ...SAMPLE_ITEMS];
}

function findItem(id) {
  return allItems().find((item) => item.id === id) || null;
}

function isLocked(item) {
  if (!item || !item.premium) return false;
  return !S.unlocked.has(item.id);
}

function typeLabel(type) {
  return type === 'story' ? 'قصة' : 'مقطع';
}

function typeHue(item) {
  if (item.type === 'clip') return item.hue ?? 300;
  return item.hue ?? 32;
}

/* ---------- الشبكة ---------- */

async function apiGet(path) {
  const headers = {};
  if (S.session?.token) headers.Authorization = `Bearer ${S.session.token}`;
  try {
    const res = await fetch(path, { headers, cache: 'no-store' });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, ...(data || {}) };
  } catch (err) {
    return { ok: false, status: 0, error: { code: 'network', message: String(err?.message || err) } };
  }
}

async function apiPost(path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (S.session?.token) headers.Authorization = `Bearer ${S.session.token}`;
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers,
      body: JSON.stringify(body || {}),
      cache: 'no-store',
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, ...(data || {}) };
  } catch (err) {
    return { ok: false, status: 0, error: { code: 'network', message: String(err?.message || err) } };
  }
}

function errorText(result) {
  return result?.error?.message || 'تعذّر إتمام الطلب.';
}

/* ---------- Pi SDK ---------- */

function sandboxFlag() {
  const local = readLocal(LS.sandbox, null);
  if (typeof local === 'boolean') return local;
  if (S.config && typeof S.config.sandbox === 'boolean') return S.config.sandbox;
  return true;
}

async function initPi() {
  if (typeof window === 'undefined' || !window.Pi || typeof window.Pi.init !== 'function') {
    S.piAvailable = false;
    S.piReady = false;
    return;
  }
  S.piAvailable = true;
  try {
    await window.Pi.init({ version: PI_SDK_VERSION, sandbox: sandboxFlag() });
    S.piReady = true;
    S.piError = null;
  } catch (err) {
    S.piReady = false;
    S.piError = String(err?.message || err || 'فشل تهيئة Pi SDK');
  }
}

function sessionStore(session) {
  S.session = session;
  if (session) writeLocal(LS.session, session);
  else {
    try {
      localStorage.removeItem(LS.session);
    } catch {
      /* ignore */
    }
  }
}

async function loginWithPi() {
  if (!S.piAvailable) {
    toast('تسجيل الدخول بـ Pi يعمل داخل Pi Browser فقط.', 'warn');
    return;
  }
  if (!S.piReady) {
    toast(`تعذّرت تهيئة Pi SDK: ${S.piError || 'سبب غير معروف'}`, 'err');
    return;
  }
  if (S.busy) return;
  S.busy = true;
  render();
  try {
    const auth = await window.Pi.authenticate(['username', 'payments'], onIncompletePaymentFound);
    const accessToken = auth && auth.accessToken;
    if (!accessToken) throw new Error('لم يصل رمز الدخول من Pi.');
    const result = await apiPost('/api/pi-auth', { accessToken });
    if (!result.ok) throw new Error(errorText(result));
    sessionStore({
      token: accessToken,
      uid: result.uid,
      username: result.username || auth?.user?.username || null,
    });
    await refreshEntitlements();
    await flushPendingPayments();
    toast(`تم الدخول باسم ${ltrText(`@${S.session.username || S.session.uid}`)}`, 'ok');
  } catch (err) {
    toast(`تعذّر تسجيل الدخول: ${String(err?.message || err)}`, 'err');
  } finally {
    S.busy = false;
    render();
  }
}

function logout() {
  sessionStore(null);
  S.unlocked = new Set();
  S.ledger = { count: 0, total: 0 };
  toast('تم تسجيل الخروج.');
  go('#/home');
}

function onIncompletePaymentFound(payment) {
  // قد تُستدعى قبل أن تكتمل الجلسة: نحفظها ونعالجها بعد الدخول.
  if (!payment || !payment.identifier) return;
  const meta = payment.metadata && typeof payment.metadata === 'object' ? payment.metadata : {};
  const payload = {
    paymentId: payment.identifier,
    txid: payment.transaction?.txid || '',
    kind: meta.kind === 'tip' ? 'tip' : 'unlock',
    itemId: meta.itemId,
    storyId: meta.storyId,
    author: meta.author,
    amount: payment.amount,
  };
  S.pendingIncomplete.push(payload);
  if (S.session) void flushPendingPayments();
}

async function flushPendingPayments() {
  if (!S.session || !S.pendingIncomplete.length) return;
  const queue = S.pendingIncomplete.splice(0, S.pendingIncomplete.length);
  for (const item of queue) {
    const body = { ...item };
    if (!body.txid) delete body.txid;
    if (!body.itemId) delete body.itemId;
    if (!body.storyId) delete body.storyId;
    const result = await apiPost('/api/pi-complete', body);
    if (result.ok) {
      await refreshEntitlements();
      await refreshLedger();
      toast('أُكمل دفع سابق كان معلّقاً.', 'ok');
    }
  }
}

async function refreshEntitlements() {
  if (!S.session) {
    S.unlocked = new Set();
    return;
  }
  const result = await apiGet('/api/pi-entitlements');
  if (result.ok && Array.isArray(result.items)) {
    S.unlocked = new Set(result.items);
  }
}

async function refreshLedger() {
  if (!S.session) {
    S.ledger = { count: 0, total: 0 };
    return;
  }
  const result = await apiGet('/api/pi-ledger');
  if (result.ok) {
    S.ledger = { count: result.count || 0, total: result.total || 0 };
  }
}

async function loadConfig() {
  const started = performance.now();
  const result = await apiGet('/api/config');
  S.latency = Math.round(performance.now() - started);
  if (result.ok) {
    S.config = result;
    S.configError = null;
  } else {
    S.config = null;
    S.configError = errorText(result);
  }
}

/* ---------- الدفع ---------- */

function payBody(kind, extra) {
  if (kind === 'tip') {
    return { kind: 'tip', storyId: extra.storyId, author: extra.author, amount: extra.amount };
  }
  return { kind: 'unlock', itemId: extra.itemId };
}

async function payWithPi(kind, extra) {
  if (!S.session) {
    toast('سجّل الدخول بـ Pi أولاً.', 'warn');
    return;
  }
  if (!S.piAvailable || !S.piReady) {
    toast('الدفع بـ Pi يعمل داخل Pi Browser فقط.', 'warn');
    return;
  }
  const amount = Number(extra.amount);
  const metadata =
    kind === 'tip'
      ? { kind: 'tip', storyId: extra.storyId, author: extra.author, app: 'amkssacineai' }
      : { kind: 'unlock', itemId: extra.itemId, app: 'amkssacineai' };
  const memo = kind === 'tip' ? `دعم الكاتب @${extra.author}` : `فتح «${extra.title}»`;
  const base = payBody(kind, extra);

  try {
    window.Pi.createPayment({ amount, memo, metadata }, {
      onReadyForServerApproval: (paymentId) => {
        apiPost('/api/pi-approve', { ...base, paymentId }).then((result) => {
          if (!result.ok) toast(`تعذّرت الموافقة على الدفع: ${errorText(result)}`, 'err');
        });
      },
      onReadyForServerCompletion: (paymentId, txid) => {
        apiPost('/api/pi-complete', { ...base, paymentId, txid }).then(async (result) => {
          if (!result.ok) {
            toast(`لم يُكتمل الدفع: ${errorText(result)}`, 'err');
            return;
          }
          await afterPaid(kind, extra);
        });
      },
      onCancel: () => toast('أُلغي الدفع. لم يُفتح أي شيء.', 'warn'),
      onError: (error) => toast(`تعذّر إتمام الدفع: ${String(error?.message || error)}`, 'err'),
    });
  } catch (err) {
    toast(`تعذّر بدء الدفع: ${String(err?.message || err)}`, 'err');
  }
}

async function afterPaid(kind, extra) {
  if (kind === 'tip') {
    await refreshLedger();
    toast(`شكراً! وصل دعمك للكاتب ${ltrText(`@${extra.author}`)} (${ltrText(`${extra.amount} Pi`)}).`, 'ok');
    render();
    return;
  }
  await refreshEntitlements();
  S.unlocked.add(extra.itemId);
  toast('تم الفتح. استمتع!', 'ok');
  render();
}

/* ---------- القراءة الصوتية ---------- */

function speechSupported() {
  try {
    return (
      typeof window !== 'undefined' &&
      !!window.speechSynthesis &&
      typeof window.speechSynthesis.speak === 'function' &&
      typeof window.SpeechSynthesisUtterance === 'function'
    );
  } catch {
    return false;
  }
}

function arabicVoice() {
  if (!speechSupported()) return null;
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.find((voice) => /^ar(\b|-|_)/i.test(String(voice.lang || ''))) || null;
  } catch {
    return null;
  }
}

function stopSpeaking() {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
  S.speaking = false;
}

function toggleSpeak(text) {
  if (!speechSupported()) {
    toast('جهازك لا يدعم القراءة الصوتية.', 'warn');
    return;
  }
  const synth = window.speechSynthesis;
  if (S.speaking) {
    stopSpeaking();
    render();
    return;
  }
  try {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text || '').slice(0, 6000));
    const voice = arabicVoice();
    utterance.lang = voice ? voice.lang : 'ar-SA';
    if (voice) utterance.voice = voice;
    utterance.rate = 0.95;
    utterance.onend = () => {
      S.speaking = false;
      render();
    };
    utterance.onerror = () => {
      S.speaking = false;
      render();
      toast('توقفت القراءة الصوتية. جرّب مرة أخرى.', 'warn');
    };
    S.speaking = true;
    synth.speak(utterance);
    if (!voice) {
      toast('لا يوجد صوت عربي على هذا الجهاز؛ سيُقرأ النص بصوت النظام وقد يكون النطق غير دقيق.', 'warn');
    }
    render();
  } catch (err) {
    S.speaking = false;
    toast(`تعذّرت القراءة الصوتية: ${String(err?.message || err)}`, 'warn');
  }
}

/* ---------- سلسلة القراءة والسجل ---------- */

function touchStreak() {
  const today = dayKey();
  const current = S.streak && S.streak.day ? S.streak : { day: null, count: 0 };
  if (current.day === today) return;
  if (current.day === yesterdayKey()) {
    S.streak = { day: today, count: Number(current.count || 0) + 1 };
  } else {
    S.streak = { day: today, count: 1 };
  }
  writeLocal(LS.streak, S.streak);
}

function pushHistory(item) {
  const list = Array.isArray(S.history) ? S.history.slice() : [];
  const filtered = list.filter((entry) => entry.id !== item.id);
  filtered.unshift({ id: item.id, at: new Date().toISOString(), type: item.type });
  S.history = filtered.slice(0, 40);
  writeLocal(LS.history, S.history);
}

function toggleFav(id) {
  const set = new Set(S.favs);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  S.favs = Array.from(set);
  writeLocal(LS.favs, S.favs);
  return set.has(id);
}

/* ===========================================================
   العرض
   =========================================================== */

function route() {
  const hash = location.hash || '#/home';
  const item = /^#\/item\/(.+)$/.exec(hash);
  if (item) return { view: 'detail', id: decodeURIComponent(item[1]) };
  const view = hash.replace(/^#\//, '').split('?')[0];
  return { view: ['home', 'library', 'add', 'settings'].includes(view) ? view : 'home' };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function streakLabel() {
  const count = Number(S.streak?.count || 0);
  if (!count) return 'لم تبدأ بعد — افتح قصة اليوم';
  if (count === 1) return 'يوم واحد';
  if (count === 2) return 'يومان';
  return `${count} أيام`;
}

function coverUrlOf(item) {
  return safeUrl(item.cover) || safeUrl(item.image) || null;
}

function cardHtml(item) {
  const words = item.type === 'story' ? countWords(item.body) : 0;
  const minutes = words ? readingMinutes(words) : 0;
  const cover = coverUrlOf(item);
  const locked = isLocked(item);
  return `<article class="card" data-item-id="${esc(item.id)}" data-testid="card" data-type="${esc(item.type)}">
    <a class="card-link" href="#/item/${encodeURIComponent(item.id)}">
      <div class="poster" style="--h:${typeHue(item)}">
        ${cover ? `<img src="${esc(cover)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()" />` : ''}
        <span class="poster-wm" aria-hidden="true">${esc(typeLabel(item.type))}</span>
        <span class="badge badge-type">${esc(typeLabel(item.type))}</span>
        ${item.premium ? `<span class="badge badge-premium ${locked ? '' : 'is-open'}" data-testid="${locked ? 'badge-locked' : 'badge-open'}">${locked ? `مقفل · ${ltr(`${item.price} Pi`)}` : '✓ مفتوح'}</span>` : ''}
      </div>
      <div class="card-body">
        <h3>${esc(item.title)}</h3>
        <p class="card-meta">${esc(item.author || '—')}${item.sample ? ' · نموذج' : ''}${item.mine ? ' · بقلمك' : ''}</p>
        <p class="card-desc">${esc(item.description || '')}</p>
        ${item.type === 'story' ? `<p class="card-stats" data-words="${words}" data-minutes="${minutes}">${words} كلمة · ${minutes} ${pluralAr(minutes, ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'])} قراءة</p>` : ''}
      </div>
    </a>
  </article>`;
}

function renderHome() {
  const items = allItems();
  const shown = S.filter === 'all' ? items : items.filter((item) => item.type === S.filter);
  const stories = items.filter((item) => item.type === 'story').length;
  const clips = items.filter((item) => item.type === 'clip').length;
  const view = $('#view-home');
  view.innerHTML = `
    <div class="hero">
      <h2>قصص قصيرة ومقاطع من صنّاع مغاربة</h2>
      <p>${stories} قصة · ${clips} مقطع · محتوى نموذجي للعرض</p>
      <div class="streak" data-testid="streak" data-streak-count="${Number(S.streak?.count || 0)}">سلسلة القراءة: ${esc(streakLabel())}</div>
    </div>
    <div class="filters" role="group" aria-label="تصفية الكتالوج">
      ${[
        ['all', 'الكل'],
        ['story', 'قصص'],
        ['clip', 'مقاطع'],
      ]
        .map(
          ([key, label]) =>
            `<button class="filter" type="button" data-filter="${key}" aria-pressed="${S.filter === key}" data-testid="filter-${key}">${label}</button>`
        )
        .join('')}
    </div>
    ${
      shown.length
        ? `<div class="grid" id="catalog" data-testid="catalog">${shown.map(cardHtml).join('')}</div>`
        : `<div class="empty">لا عناصر في هذا التصنيف بعد. أضف أول قصة من تبويب «أضف».</div>`
    }
    <p class="footer-note">العناصر المعلَّمة بـ«نموذج» وضعها صاحب التطبيق للعرض فقط. قصصك ومقاطعك تُحفظ على هذا الجهاز (localStorage).</p>
  `;
}

/* ---------- تفاصيل العنصر ---------- */

function normalisedQuiz(item) {
  if (!Array.isArray(item.quiz)) return [];
  return item.quiz.filter(
    (q) =>
      q &&
      typeof q.q === 'string' &&
      q.q.trim() &&
      Array.isArray(q.options) &&
      q.options.filter((opt) => String(opt || '').trim()).length >= 2
  );
}

function quizHtml(item) {
  const quiz = normalisedQuiz(item);
  if (!quiz.length) return '';
  const result = S.quizResult && S.quizResult.itemId === item.id ? S.quizResult : null;
  return `<div class="panel" data-testid="quiz">
    <h3>اختبر فهمك (${quiz.length} ${pluralAr(quiz.length, ['سؤال', 'سؤالان', 'أسئلة', 'سؤالاً'])})</h3>
    ${quiz
      .map((q, qi) => {
        const options = q.options
          .map((opt, oi) => ({ text: String(opt || '').trim(), index: oi }))
          .filter((opt) => opt.text);
        return `<div class="quiz-q" data-quiz-index="${qi}">
          <h4>${qi + 1}. ${esc(q.q)}</h4>
          ${options
            .map((opt) => {
              const chosen = S.answers[`${item.id}:${qi}`] === opt.index;
              let cls = 'quiz-opt';
              if (result) {
                if (opt.index === q.correct) cls += ' is-correct';
                else if (chosen) cls += ' is-wrong';
              }
              return `<label class="${cls}"><input type="radio" name="ans-${qi}" value="${opt.index}" data-answer="${qi}" ${chosen ? 'checked' : ''} ${result ? 'disabled' : ''} /><span>${esc(opt.text)}</span></label>`;
            })
            .join('')}
        </div>`;
      })
      .join('')}
    ${
      result
        ? `<div class="score ${result.score === quiz.length ? '' : 'low'}" data-testid="quiz-score">نتيجتك: ${result.score} من ${quiz.length}</div>`
        : `<button class="btn btn-gold mt10" type="button" data-action="quiz-submit" data-id="${esc(item.id)}" data-testid="quiz-submit">صحّح إجاباتي</button>`
    }
  </div>`;
}

function supportHtml(item) {
  if (item.mine) return '';
  const author = item.author || 'amkssa';
  return `<div class="panel" data-testid="support">
    <h3>ادعم الكاتب</h3>
    <p class="explain">دعم مباشر لـ ${ltr(`@${author}`)} بالـ ${ltr('Pi')}. يُسجَّل في سجل الدعم على الخادم، ويُحوَّل للكاتب يدوياً في هذا النموذج.</p>
    <div class="btn-row mt10">
      ${TIP_AMOUNTS.map(
        (amount) =>
          `<button class="btn btn-sm ${amount === 1 ? 'btn-gold' : ''}" type="button" data-action="tip" data-amount="${amount}" data-id="${esc(item.id)}" data-author="${esc(author)}" data-testid="tip-${amount}">${amount} Pi</button>`
      ).join('')}
    </div>
    ${S.ledger.count ? `<p class="explain mt10">سجلّك: ${S.ledger.count} ${pluralAr(S.ledger.count, ['دفعة', 'دفعتان', 'دفعات', 'دفعة'])} دعم بمجموع ${S.ledger.total} Pi.</p>` : ''}
  </div>`;
}

function unlockActionsHtml(item) {
  if (!S.session) {
    return `<button class="btn btn-gold" type="button" data-action="login" data-testid="unlock-login">سجّل الدخول بـ Pi للفتح</button>`;
  }
  if (!S.piAvailable || !S.piReady) {
    return `<p class="explain">الدفع بـ Pi يعمل داخل Pi Browser فقط. ${S.piAvailable ? esc(S.piError || '') : ''}</p>`;
  }
  return `<button class="btn btn-gold" type="button" data-action="unlock" data-id="${esc(item.id)}" data-testid="unlock-btn">افتح بـ ${item.price} Pi</button>`;
}

function readAloudHtml(item) {
  if (!speechSupported()) {
    return `<div class="note" data-testid="tts-unsupported">جهازك لا يدعم القراءة الصوتية. يمكنك قراءة النص كاملاً.</div>`;
  }
  const voice = arabicVoice();
  return `<div class="btn-row mt10" data-testid="tts-row">
    <button class="btn btn-sm" type="button" data-action="speak" data-id="${esc(item.id)}" data-testid="tts-btn">${S.speaking ? '⏸ إيقاف القراءة' : '▶ استمع للقصة'}</button>
    <span class="pill">${voice ? `صوت عربي: ${esc(voice.name)}` : 'لا صوت عربي على هذا الجهاز'}</span>
  </div>`;
}

function clipHtml(item) {
  const youtube = parseYouTube(item.src);
  if (!youtube) {
    return `<div class="empty mt14" data-testid="clip-unsupported">هذا المقطع غير متاح: يعرض التطبيق مقاطع يوتيوب المضمّنة فقط.</div>`;
  }
  const embed = `https://www.youtube.com/embed/${encodeURIComponent(youtube.id)}`;
  // sandbox بلا allow-popups ولا allow-top-navigation: يمنع الإطار من إخراج المستخدم من التطبيق.
  return `<div class="frame-wrap" data-testid="clip-frame-wrap">
    <iframe
      data-testid="clip-frame"
      src="${esc(embed)}"
      title="${esc(item.title)}"
      sandbox="allow-scripts allow-same-origin allow-presentation"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowfullscreen
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>
  </div>`;
}

function renderDetail(id) {
  const view = $('#view-detail');
  const item = findItem(id);
  if (!item) {
    view.innerHTML = `<a class="back" href="#/home">→ الرئيسية</a><div class="empty">لم يُعثر على هذا العنصر.</div>`;
    return;
  }

  if (item.type === 'story') {
    touchStreak();
    pushHistory(item);
  }

  const words = item.type === 'story' ? countWords(item.body) : 0;
  const minutes = words ? readingMinutes(words) : 0;
  const locked = isLocked(item);
  const cover = coverUrlOf(item);
  const faved = S.favs.includes(item.id);

  const storyBody = String(item.body || '')
    .split(/\n{2,}/)
    .map((para) => `<p>${esc(para)}</p>`)
    .join('');

  const teaser = esc(String(item.body || '').slice(0, 220));

  view.innerHTML = `
    <a class="back" href="#/home" data-testid="detail-back">→ الرئيسية</a>
    <div class="detail-hero" style="--h:${typeHue(item)}">
      ${cover ? `<img src="${esc(cover)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()" />` : ''}
      <span class="poster-wm" aria-hidden="true">${esc(typeLabel(item.type))}</span>
    </div>
    <h2 class="detail-title" data-testid="detail-title">${esc(item.title)}</h2>
    <div class="detail-meta">
      <span class="pill">${esc(typeLabel(item.type))}</span>
      <span class="pill">${ltr(`@${item.author || '—'}`)}</span>
      ${item.sample ? '<span class="pill">نموذج</span>' : ''}
      ${item.mine ? '<span class="pill">بقلمك</span>' : ''}
      ${item.premium ? `<span class="pill ${locked ? '' : 'gold'}">${locked ? `مدفوع · ${ltr(`${item.price} Pi`)}` : 'مفتوح ✓'}</span>` : '<span class="pill">مجاني</span>'}
      ${item.type === 'story' ? `<span class="pill" data-testid="story-stats" data-words="${words}" data-minutes="${minutes}">${words} كلمة · ${minutes} ${pluralAr(minutes, ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'])} قراءة</span>` : ''}
    </div>
    <p class="detail-desc">${esc(item.description || '')}</p>

    ${
      item.type === 'story'
        ? `<div class="btn-row mt10">
            <button class="btn btn-sm" type="button" data-action="fav" data-id="${esc(item.id)}" data-testid="fav-btn">${faved ? '★ في مكتبتي' : '☆ أضف إلى مكتبتي'}</button>
          </div>
          ${locked ? '' : readAloudHtml(item)}`
        : ''
    }

    ${
      item.type === 'clip'
        ? clipHtml(item)
        : locked
          ? `<div class="teaser" data-testid="teaser">${teaser}</div>
             <div class="lock" data-testid="lock-panel">
               <div class="lock-icon" aria-hidden="true">مقفل</div>
               <h3>محتوى مدفوع · ${ltr(`${item.price} Pi`)}</h3>
               <p>افتح هذه القصة مرة واحدة بـ ${ltr('Pi')} وتبقى مفتوحة لحسابك بعد إعادة التحميل.</p>
               <div class="actions">${unlockActionsHtml(item)}</div>
             </div>`
          : `<div class="prose" data-testid="story-body">${storyBody}</div>
             ${quizHtml(item)}`
    }

    ${item.type === 'story' && !locked ? supportHtml(item) : ''}

    <p class="footer-note">amkssacineai — نموذج أولي. المحتوى النموذجي من صاحب التطبيق، وما تنشره يُحفظ على جهازك فقط.</p>
  `;
}

/* ---------- مكتبتي ---------- */

function shelfItemHtml(item, note) {
  const cover = coverUrlOf(item);
  return `<a class="shelf-item" href="#/item/${encodeURIComponent(item.id)}" data-testid="shelf-item" data-item-id="${esc(item.id)}">
    <div class="shelf-thumb" style="--h:${typeHue(item)}">${cover ? `<img src="${esc(cover)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()" />` : ''}</div>
    <div class="shelf-body">
      <h3>${esc(item.title)}</h3>
      <p>${esc(typeLabel(item.type))} · ${esc(note)}</p>
    </div>
  </a>`;
}

function renderLibrary() {
  const view = $('#view-library');
  const favs = S.favs.map(findItem).filter(Boolean);
  const history = S.history
    .map((entry) => ({ item: findItem(entry.id), entry }))
    .filter((row) => row.item);

  view.innerHTML = `
    <div class="section-head">
      <h2>مكتبتي</h2>
      <span class="hint">محفوظة على هذا الجهاز</span>
    </div>

    <div class="panel">
      <h3>المفضّلة (${favs.length})</h3>
      ${
        favs.length
          ? `<div class="shelf" data-testid="fav-list">${favs.map((item) => shelfItemHtml(item, 'في المفضّلة')).join('')}</div>`
          : `<p class="explain" data-testid="fav-empty">لا شيء هنا بعد. افتح أي قصة واضغط «أضف إلى مكتبتي».</p>`
      }
    </div>

    <div class="panel">
      <h3>آخر ما قرأت (${history.length})</h3>
      ${
        history.length
          ? `<div class="shelf" data-testid="history-list">${history
              .map(({ item, entry }) => shelfItemHtml(item, new Date(entry.at).toLocaleString('ar-MA')))
              .join('')}</div>`
          : `<p class="explain" data-testid="history-empty">لم تفتح أي قصة بعد.</p>`
      }
    </div>

    <p class="footer-note">سلسلة القراءة: ${esc(streakLabel())}. تُحسب عند فتح أي قصة في يوم جديد.</p>
  `;
}

/* ---------- أضف ---------- */

function quizBuilderHtml() {
  const rows = S.quizDraft
    .map(
      (q, i) => `<div class="quiz-row" data-quiz-row="${i}">
        <div class="field">
          <label>السؤال ${i + 1}</label>
          <input class="input" data-quiz-field="q" value="${esc(q.q)}" placeholder="مثال: أين تجري القصة؟" data-testid="quiz-q-${i}" />
        </div>
        <div class="field">
          <label>الخيارات — اختر دائرة الإجابة الصحيحة</label>
          ${[0, 1, 2, 3]
            .map(
              (o) => `<div class="opt-line">
                <input type="radio" name="correct-${i}" value="${o}" data-quiz-correct="${i}" ${Number(q.correct) === o ? 'checked' : ''} aria-label="الإجابة الصحيحة للخيار ${o + 1}" data-testid="quiz-correct-${i}-${o}" />
                <input class="input" data-quiz-field="opt" data-opt-index="${o}" value="${esc((q.options || [])[o] || '')}" placeholder="خيار ${o + 1}" data-testid="quiz-opt-${i}-${o}" />
              </div>`
            )
            .join('')}
        </div>
        <button class="btn btn-ghost btn-sm" type="button" data-action="remove-question" data-index="${i}" data-testid="remove-question-${i}">حذف السؤال</button>
      </div>`
    )
    .join('');

  return `<div class="panel" data-testid="quiz-builder">
    <h3>أسئلة فهم (اختياري)</h3>
    <p class="explain">أضف حتى ${MAX_QUIZ_QUESTIONS} أسئلة اختيار من متعدد (خياران على الأقل لكل سؤال). القارئ يجيب بعد القراءة ويرى نتيجته.</p>
    ${rows}
    ${
      S.quizDraft.length < MAX_QUIZ_QUESTIONS
        ? `<button class="btn btn-ghost btn-sm mt8" type="button" data-action="add-question" data-testid="add-question">+ إضافة سؤال</button>`
        : ''
    }
  </div>`;
}

function storyFormHtml() {
  const draft = S.storyDraft || { title: '', body: '', cover: '' };
  const draftWords = countWords(draft.body);
  return `<form id="story-form" data-testid="story-form" novalidate>
    <div class="form-card">
      <div class="field">
        <label for="story-title">عنوان القصة</label>
        <input id="story-title" class="input" maxlength="90" placeholder="مثال: مقهى الحديقة" value="${esc(draft.title)}" data-testid="story-title" />
      </div>
      <div class="field">
        <label for="story-body">النص</label>
        <textarea id="story-body" class="textarea" placeholder="اكتب قصتك هنا… افصل بين الفقرات بسطر فارغ." data-testid="story-body">${esc(draft.body)}</textarea>
        <span class="sub" id="story-stats" data-testid="story-stats-input">${draftWords} كلمة · ${readingMinutes(draftWords)} ${pluralAr(readingMinutes(draftWords), ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'])} قراءة</span>
      </div>
      <div class="field">
        <label for="story-cover">رابط صورة الغلاف (اختياري)</label>
        <input id="story-cover" class="input" dir="ltr" placeholder="https://example.com/cover.jpg" value="${esc(draft.cover)}" data-testid="story-cover" />
      </div>
      <button class="btn btn-gold" type="submit" data-testid="story-submit">نشر القصة</button>
      <p class="sub">تُضاف القصة إلى الكتالوج فوراً وتُحفظ على هذا الجهاز فقط.</p>
    </div>
    ${quizBuilderHtml()}
  </form>`;
}

function clipFormHtml() {
  return `<form id="clip-form" data-testid="clip-form" novalidate>
    <div class="form-card">
      <div class="field">
        <label for="clip-title">عنوان المقطع</label>
        <input id="clip-title" class="input" maxlength="90" placeholder="مثال: غروب المدينة" data-testid="clip-title" />
      </div>
      <div class="field">
        <label for="clip-url">رابط الفيديو</label>
        <input id="clip-url" class="input" dir="ltr" placeholder="https://www.youtube.com/watch?v=..." data-testid="clip-url" />
        <span class="sub">روابط يوتيوب فقط، وتُعرض داخل التطبيق.</span>
      </div>
      <div class="field">
        <label for="clip-desc">وصف قصير (اختياري)</label>
        <input id="clip-desc" class="input" maxlength="140" placeholder="عن ماذا هذا المقطع؟" data-testid="clip-desc" />
      </div>
      <button class="btn btn-gold" type="submit" data-testid="clip-submit">نشر المقطع</button>
      <p class="sub">لا ترفع أو تعِد بثّ محتوى لا تملكه.</p>
    </div>
  </form>`;
}

function refreshQuizBuilder() {
  const node = document.querySelector('[data-testid="quiz-builder"]');
  if (!node) {
    render();
    return;
  }
  const wrapper = document.createElement('div');
  wrapper.innerHTML = quizBuilderHtml();
  const next = wrapper.firstElementChild;
  if (next) node.replaceWith(next);
  else render();
}

function renderAdd() {
  const view = $('#view-add');
  view.innerHTML = `
    <div class="section-head">
      <h2>أضف إلى الكتالوج</h2>
      <span class="hint">${S.session ? `باسم ${ltr(`@${S.session.username || S.session.uid}`)}` : 'بلا تسجيل دخول — يُحفظ محلياً'}</span>
    </div>
    <div class="segmented two" role="tablist">
      <button type="button" role="tab" data-add-mode="story" aria-selected="${S.addMode === 'story'}" data-testid="mode-story">قصة</button>
      <button type="button" role="tab" data-add-mode="clip" aria-selected="${S.addMode === 'clip'}" data-testid="mode-clip">مقطع</button>
    </div>
    ${S.addMode === 'story' ? storyFormHtml() : clipFormHtml()}
    <p class="footer-note">لا حسابات ولا خادم للمحتوى في هذا النموذج: كل ما تنشره يبقى على هذا الجهاز (localStorage).</p>
  `;
}

/* ---------- الإعدادات ---------- */

function renderSettings() {
  const view = $('#view-settings');
  const config = S.config;
  const status = config
    ? `<span class="dot ok"></span>متصل${typeof S.latency === 'number' ? ` · ${S.latency}ms` : ''}`
    : `<span class="dot err"></span>غير متاح${S.configError ? ` · ${esc(S.configError)}` : ''}`;

  view.innerHTML = `
    <div class="section-head"><h2>الإعدادات</h2><span class="hint">v${esc(config?.version || '0.1.0')}</span></div>

    <div class="panel">
      <h3>حالة الخادم</h3>
      <div class="row"><span class="k">الاتصال</span><span class="v" data-testid="server-status">${status}</span></div>
      <div class="row"><span class="k">مفتاح PI_API_KEY</span><span class="v" data-testid="api-key-state">${config ? (config.apiKeyConfigured ? 'مضبوط على الخادم' : 'غير مضبوط') : '—'}</span></div>
      <div class="row"><span class="k">مخزن الاستحقاقات</span><span class="v" data-testid="store-driver">${esc(config?.store || '—')}</span></div>
      <div class="row"><span class="k">الشبكة</span><span class="v" data-testid="network-state">${esc(config?.network || '—')}</span></div>
      <button class="btn btn-ghost btn-sm mt10" type="button" data-action="recheck" data-testid="recheck">فحص الخادم من جديد</button>
    </div>

    <div class="panel">
      <h3>وضع Sandbox</h3>
      <div class="row">
        <span class="k">Pi SDK sandbox</span>
        <button class="switch" type="button" role="switch" aria-checked="${sandboxFlag()}" aria-label="تبديل وضع Sandbox" data-action="toggle-sandbox" data-testid="sandbox-toggle"></button>
      </div>
      <p class="explain mt10">وضع <strong>Testnet</strong> شبكة اختبار: أرصدة ومدفوعات تجريبية، لا أموال حقيقية فيها. استخدمه أثناء البناء والمراجعة.</p>
      <p class="explain">وضع <strong>Mainnet</strong> الشبكة الرئيسية: مدفوعات Pi حقيقية ولا رجعة فيها. لا تنتقل إليه قبل إنهاء قائمة التحقق في بوابة المطورين.</p>
      <p class="explain">القيمة الحالية: <span class="kbd">${sandboxFlag() ? 'sandbox: true' : 'sandbox: false'}</span> — التغيير يُطبَّق بعد إعادة التحميل.</p>
      <button class="btn btn-ghost btn-sm mt8" type="button" data-action="reload" data-testid="reload">إعادة التحميل</button>
    </div>

    <div class="panel">
      <h3>الحساب</h3>
      ${
        S.session
          ? `<div class="row"><span class="k">المستخدم</span><span class="v" data-testid="session-user">${ltr(`@${S.session.username || S.session.uid}`)}</span></div>
             <div class="row"><span class="k">المعرّف (uid)</span><span class="v">${esc(S.session.uid)}</span></div>
             <div class="row"><span class="k">نوع الجلسة</span><span class="v" data-testid="session-kind">Pi (تم التحقق على الخادم)</span></div>
             <div class="row"><span class="k">عناصر مفتوحة</span><span class="v" data-testid="entitlements-count">${S.unlocked.size}</span></div>
             <div class="row"><span class="k">دعم الكتّاب</span><span class="v">${S.ledger.count} دفعة · ${S.ledger.total} Pi</span></div>
             <button class="btn btn-ghost btn-sm mt10" type="button" data-action="logout" data-testid="logout">تسجيل الخروج</button>`
          : `<p class="explain">لم تسجّل الدخول. الدخول بـ Pi يفتح العناصر المدفوعة ويربطها بحسابك.</p>
             <div class="btn-row mt10">
               <button class="btn btn-gold btn-sm" type="button" data-action="login" data-testid="login-settings">الدخول بـ Pi</button>
             </div>`
      }
    </div>

    <div class="panel">
      <h3>حول هذا النموذج</h3>
      <p class="explain">البيانات: قصصك ومقاطعك ومفضلتك وسجل قراءتك محفوظة على هذا الجهاز (localStorage). لا حسابات ولا مزامنة بين الأجهزة.</p>
      <p class="explain">الاستحقاقات: مخزن الخادم هو المرجع. الافتراضي في الذاكرة، ويحتاج الإنتاج قاعدة بيانات حقيقية.</p>
      <p class="explain">Pi SDK ${PI_SDK_VERSION} — التطبيق مصمّم للعمل داخل Pi Browser.</p>
    </div>

    <p class="footer-note">لا تشارك أبداً عبارة استرداد محفظتك (wallet seed) ولا مفتاح API مع أي شخص أو تطبيق.</p>
  `;
}

/* ---------- الحفظ ---------- */

function parseYouTube(rawUrl) {
  const href = safeUrl(rawUrl);
  if (!href) return null;
  let url;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./i, '').toLowerCase();
  const valid = (id) => (typeof id === 'string' && /^[\w-]{6,20}$/.test(id) ? { id } : null);

  if (host === 'youtu.be') {
    return valid(url.pathname.split('/').filter(Boolean)[0]);
  }
  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    const fromQuery = url.searchParams.get('v');
    if (fromQuery) return valid(fromQuery);
    const match = /^\/(?:embed|shorts|live|v)\/([\w-]{6,20})/.exec(url.pathname);
    if (match) return valid(match[1]);
  }
  return null;
}

function excerpt(text, max = 120) {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).trimEnd()}…`;
}

function randomHue() {
  return Math.floor(Math.random() * 360);
}

function readQuizFromDom() {
  const rows = $$('[data-quiz-row]');
  if (!rows.length) return [];
  return rows.map((row) => {
    const qEl = row.querySelector('[data-quiz-field="q"]');
    const options = [0, 1, 2, 3].map((o) => {
      const el = row.querySelector(`[data-quiz-field="opt"][data-opt-index="${o}"]`);
      return el ? el.value : '';
    });
    const checked = row.querySelector('[data-quiz-correct]:checked');
    return { q: qEl ? qEl.value : '', options, correct: checked ? Number(checked.value) : 0 };
  });
}

function validateQuiz(raw) {
  const cleaned = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i] || {};
    const questionText = String(entry.q || '').trim();
    const options = Array.isArray(entry.options) ? entry.options : [];
    const filled = options
      .map((option, index) => ({ text: String(option || '').trim(), index }))
      .filter((option) => option.text);

    if (!questionText && !filled.length) continue; // سؤال فارغ تماماً: يُتجاهل

    if (!questionText) {
      return { ok: false, message: `السؤال ${i + 1}: اكتب نص السؤال أو احذفه.` };
    }
    if (filled.length < 2) {
      return { ok: false, message: `السؤال ${i + 1}: اكتب خيارين على الأقل.` };
    }
    const correctIndex = Number(entry.correct);
    const target = filled.find((option) => option.index === correctIndex);
    if (!target) {
      return {
        ok: false,
        message: `السؤال ${i + 1}: الإجابة الصحيحة تشير إلى خيار فارغ. اكتب نص ذلك الخيار أو اختر إجابة صحيحة أخرى.`,
      };
    }
    cleaned.push({
      q: questionText,
      options: filled.map((option) => option.text),
      correct: filled.indexOf(target),
    });
  }
  return { ok: true, quiz: cleaned };
}

function saveStory(form) {
  const title = String(form.querySelector('#story-title')?.value || '').trim();
  const body = String(form.querySelector('#story-body')?.value || '').trim();
  const coverRaw = String(form.querySelector('#story-cover')?.value || '').trim();

  if (title.length < 3) {
    toast('العنوان قصير جداً: 3 أحرف على الأقل.', 'err');
    return;
  }
  if (countWords(body) < 5) {
    toast('النص قصير جداً: 5 كلمات على الأقل.', 'err');
    return;
  }
  let cover = null;
  if (coverRaw) {
    cover = safeUrl(coverRaw);
    if (!cover) {
      toast('رابط الغلاف يجب أن يبدأ بـ http أو https.', 'err');
      return;
    }
  }

  const quizCheck = validateQuiz(readQuizFromDom());
  if (!quizCheck.ok) {
    toast(quizCheck.message, 'err');
    return;
  }

  const item = {
    id: `u-story-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'story',
    title,
    body,
    cover,
    description: excerpt(body, 110),
    author: S.session?.username || 'زائر',
    createdAt: new Date().toISOString(),
    premium: false,
    quiz: quizCheck.quiz,
    hue: randomHue(),
  };

  const list = userStories();
  list.unshift(item);
  writeLocal(LS.stories, list);
  S.quizDraft = [];
  S.storyDraft = { title: '', body: '', cover: '' };
  toast('نُشرت القصة وأُضيفت إلى الكتالوج.', 'ok');
  go(`#/item/${encodeURIComponent(item.id)}`);
}

function saveClip(form) {
  const title = String(form.querySelector('#clip-title')?.value || '').trim();
  const urlRaw = String(form.querySelector('#clip-url')?.value || '').trim();
  const description = String(form.querySelector('#clip-desc')?.value || '').trim();

  if (title.length < 3) {
    toast('عنوان المقطع قصير جداً: 3 أحرف على الأقل.', 'err');
    return;
  }
  const src = safeUrl(urlRaw);
  if (!src) {
    toast('الرابط غير صالح: يجب أن يبدأ بـ http أو https.', 'err');
    return;
  }
  const youtube = parseYouTube(src);
  if (!youtube) {
    toast('يُقبل رابط يوتيوب فقط.', 'err');
    return;
  }

  const item = {
    id: `u-clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'clip',
    title,
    src,
    provider: 'youtube',
    videoId: youtube.id,
    description: description || 'مقطع من يوتيوب',
    author: S.session?.username || 'زائر',
    createdAt: new Date().toISOString(),
    premium: false,
    hue: randomHue(),
  };

  const list = userClips();
  list.unshift(item);
  writeLocal(LS.clips, list);
  toast('نُشر المقطع وأُضيف إلى الكتالوج.', 'ok');
  go(`#/item/${encodeURIComponent(item.id)}`);
}

/* ---------- الأحداث ---------- */

async function handleAction(el) {
  const action = el.dataset.action;
  const id = el.dataset.id;

  switch (action) {
    case 'login':
      await loginWithPi();
      break;

    case 'logout':
      logout();
      break;

    case 'unlock': {
      const item = findItem(id);
      if (!item) return;
      await payWithPi('unlock', { itemId: item.id, amount: item.price, title: item.title });
      break;
    }

    case 'tip': {
      const item = findItem(id);
      if (!item) return;
      await payWithPi('tip', {
        storyId: item.id,
        author: el.dataset.author || item.author,
        amount: Number(el.dataset.amount),
      });
      break;
    }

    case 'speak': {
      const item = findItem(id);
      if (!item) return;
      toggleSpeak(`${item.title}. ${item.body || ''}`);
      break;
    }

    case 'fav': {
      const added = toggleFav(id);
      toast(added ? 'أُضيفت إلى مكتبتك.' : 'أُزيلت من مكتبتك.');
      render();
      break;
    }

    case 'quiz-submit': {
      const item = findItem(id);
      if (!item) return;
      const quiz = normalisedQuiz(item);
      const answers = {};
      let answered = 0;
      $$('[data-answer]').forEach((input) => {
        if (input.checked) {
          answers[`${id}:${input.dataset.answer}`] = Number(input.value);
          answered += 1;
        }
      });
      if (answered < quiz.length) {
        toast('أجب عن كل الأسئلة أولاً.', 'warn');
        return;
      }
      let score = 0;
      quiz.forEach((question, index) => {
        if (answers[`${id}:${index}`] === question.correct) score += 1;
      });
      S.answers = { ...S.answers, ...answers };
      S.quizResult = { itemId: id, score };
      render();
      break;
    }

    case 'add-question': {
      S.quizDraft = readQuizFromDom();
      if (S.quizDraft.length >= MAX_QUIZ_QUESTIONS) return;
      S.quizDraft.push({ q: '', options: ['', '', '', ''], correct: 0 });
      refreshQuizBuilder();
      break;
    }

    case 'remove-question': {
      S.quizDraft = readQuizFromDom();
      S.quizDraft.splice(Number(el.dataset.index), 1);
      refreshQuizBuilder();
      break;
    }

    case 'recheck': {
      await loadConfig();
      await initPi();
      if (S.session) await refreshEntitlements();
      render();
      toast('تم فحص الخادم.', 'ok');
      break;
    }

    case 'toggle-sandbox': {
      const next = !sandboxFlag();
      writeLocal(LS.sandbox, next);
      toast(`سيُطبَّق وضع ${next ? 'Testnet (تجربة)' : 'Mainnet (إنتاج)'} بعد إعادة التحميل.`, 'warn');
      render();
      break;
    }

    case 'reload':
      location.reload();
      break;

    default:
      break;
  }
}

function wireStatic() {
  const chip = $('#auth-chip');
  if (chip) {
    chip.addEventListener('click', () => {
      if (S.session) go('#/settings');
      else if (S.piAvailable) void loginWithPi();
      else toast('تسجيل الدخول بـ Pi يعمل داخل Pi Browser فقط.', 'warn');
    });
  }

  $$('.tabbar button').forEach((button) => {
    button.addEventListener('click', () => go(`#/${button.dataset.nav}`));
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const filterButton = target.closest('[data-filter]');
    if (filterButton) {
      S.filter = filterButton.dataset.filter;
      render();
      return;
    }

    const modeButton = target.closest('[data-add-mode]');
    if (modeButton) {
      S.addMode = modeButton.dataset.addMode;
      if (S.addMode !== 'story') S.quizDraft = readQuizFromDom();
      render();
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (actionEl) {
      event.preventDefault();
      void handleAction(actionEl);
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === 'story-form') {
      event.preventDefault();
      saveStory(form);
    } else if (form.id === 'clip-form') {
      event.preventDefault();
      saveClip(form);
    }
  });

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.id === 'story-title') S.storyDraft.title = target.value;
    if (target.id === 'story-cover') S.storyDraft.cover = target.value;
    if (target.id === 'story-body') {
      S.storyDraft.body = target.value;
      const words = countWords(target.value);
      const stats = $('#story-stats');
      if (stats) {
        stats.textContent = `${words} كلمة · ${readingMinutes(words)} ${pluralAr(readingMinutes(words), ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'])} قراءة`;
      }
    }
  });

  window.addEventListener('hashchange', render);
}

function updateChrome() {
  const chip = $('#auth-chip');
  if (chip) {
    if (S.session) {
      chip.innerHTML = ltr(`@${S.session.username || S.session.uid}`);
      chip.classList.add('is-user');
      chip.disabled = false;
      chip.setAttribute('aria-label', 'الحساب الحالي');
    } else {
      chip.textContent = 'الدخول بـ Pi';
      chip.classList.remove('is-user');
      chip.disabled = false;
    }
  }

  const banner = $('#pi-banner');
  if (banner) {
    let html = '';
    if (!S.piAvailable) {
      html = `<strong>أنت خارج Pi Browser.</strong> تسجيل الدخول والدفع بـ Pi يحتاجان فتح التطبيق داخل Pi Browser. التصفّح والنشر يعملان هنا للمعاينة فقط.`;
    } else if (!S.piReady) {
      html = `<strong>تعذّرت تهيئة Pi SDK.</strong> ${esc(S.piError || 'سبب غير معروف')} — أعد التحميل أو افتح التطبيق من Pi Browser.`;
    }
    banner.hidden = !html;
    if (html) banner.innerHTML = html;
  }
}

function render() {
  const current = route();
  const map = {
    home: '#view-home',
    library: '#view-library',
    add: '#view-add',
    settings: '#view-settings',
    detail: '#view-detail',
  };
  Object.entries(map).forEach(([key, selector]) => {
    const el = $(selector);
    if (el) el.hidden = key !== current.view;
  });
  $$('.tabbar button').forEach((button) => {
    if (button.dataset.nav === current.view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  updateChrome();

  if (current.view === 'home') renderHome();
  else if (current.view === 'library') renderLibrary();
  else if (current.view === 'add') renderAdd();
  else if (current.view === 'settings') renderSettings();
  else renderDetail(current.id);
}

/* ---------- التشغيل ---------- */

async function boot() {
  S.favs = readLocal(LS.favs, []) || [];
  if (!Array.isArray(S.favs)) S.favs = [];
  S.history = readLocal(LS.history, []) || [];
  if (!Array.isArray(S.history)) S.history = [];
  S.streak = readLocal(LS.streak, { day: null, count: 0 }) || { day: null, count: 0 };

  const savedSession = readLocal(LS.session, null);
  if (savedSession && savedSession.token) S.session = savedSession;

  wireStatic();
  render();

  await loadConfig();
  await initPi();
  render();

  if (S.session) {
    await refreshEntitlements();
    await refreshLedger();
    render();
  }

  if (speechSupported()) {
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', () => render());
    } catch {
      /* بعض المتصفحات لا تدعم الحدث */
    }
  }
}

boot().catch((err) => {
  // لا نترك الواجهة فارغة أبداً.
  toast(`تعذّر تشغيل التطبيق: ${String(err?.message || err)}`, 'err');
});
