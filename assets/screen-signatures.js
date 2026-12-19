/* Screen signatures -> one state, with confidence and the manual entry path.
   Pure logic (no DOM) so node can test it: see tests/identify.test.js.
   Works on OCR text from a screenshot and on a typed description, same matcher. */
window.GRA_IDENTIFY = (function () {
  var I = window.GRA_INTAKE;

  /* ---------------- text preparation ---------------- */

  var BIDI = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
  var PUNCT = /[^\p{L}\p{N}\p{M}\s]+/gu;

  function prep(s) {
    return String(s || '')
      .replace(BIDI, ' ')
      .replace(PUNCT, ' ')
      .split(/\s+/)
      .map(function (w) { return w; })
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  /* I.norm() handles Arabic letters, diacritics and digits; prep() removes bidi marks and punctuation. */
  function normText(s) { return prep(I.norm(prep(s))); }

  function stem(w) {
    var x = w;
    if (x.length > 5 && /^(وال|بال|كال|فال)/.test(x)) x = x.slice(3);
    else if (x.length > 4 && /^(ال|لل)/.test(x)) x = x.slice(2);
    if (x.length > 4) x = x.replace(/(ه|ات|ون|ين|ان|ها|هم)$/, '');
    return x;
  }

  function lev(a, b) {
    if (a === b) return 0;
    var la = a.length, lb = b.length;
    if (!la) return lb;
    if (!lb) return la;
    if (Math.abs(la - lb) > 2) return 3;
    var prev = new Array(lb + 1), cur = new Array(lb + 1), i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur[0] = i;
      for (j = 1; j <= lb; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[lb];
  }

  /* OCR drops, adds and swaps letters; compare stems with a small edit budget. */
  function sameWord(a, b) {
    if (a === b) return true;
    var sa = stem(a), sb = stem(b);
    if (sa === sb) return true;
    var n = Math.min(sa.length, sb.length);
    if (n < 3) return false;
    var d = lev(sa, sb);
    if (n >= 6) return d <= 2;
    if (n >= 4) return d <= 1;
    return false;
  }

  /* Words that carry no signal on their own: a phrase has to be held up by the
     words that name the state, not by "this", "your" or "تم". */
  var STOP = (function () {
    var list = ('تم هذا هذه هذة هو هي هم في من علي الي ان لا لم لن ما مع عن او قد كان كانت كل بعد قبل حتي ثم لكن يا انه انها الذي التي به له بها عليه فيه هناك لقد يكون تكون عند لدي كيف ايه ايش '
      + 'the a an to of and or is are was were be been being it its this that these those you your my me i we our in on at for with as if not no do does did done can could will would should have has had from by than then so but all any some more most there here what which when how why who whom whose also just only very about into over under such same other').split(' ');
    var set = Object.create(null);
    list.forEach(function (w) { if (w) set[w] = 1; });
    return set;
  })();
  function informative(w) { return w.length >= 3 && !STOP[w]; }

  /* ---------------- the signature library ---------------- */

  var SCREEN_SIGS = [
    { state: 'too_many', screen: 'too_many', phrases: [
      { p: 'تعذر اتمام محاولات كثيرة', w: 5, d: 1 },
      { p: 'محاولات كثيرة غير ناجحة', w: 5 },
      { p: 'جرّب مرة أخرى بعد بضع ساعات', w: 4 },
      { p: 'حاول مرة أخرى بعد بضع ساعات', w: 4 },
      { p: 'غير متاح نتيجة إخفاق', w: 4 },
      { p: 'إخفاق العديد من المحاولات', w: 4 },
      { p: 'تم حظر تسجيل الدخول مؤقتا', w: 3 },
      { p: 'too many failed attempts', w: 5 },
      { p: 'too many attempts', w: 5, d: 1 },
      { p: 'try again in a few hours', w: 4 },
      { p: 'unavailable because of too many', w: 4 }
    ] },
    { state: 'not_verified', screen: 'not_verified', phrases: [
      { p: 'تعذر التحقق من أن هذا الحساب ملك لك', w: 5, d: 1 },
      { p: 'لم نتمكن من التحقق من أن هذا الحساب ملك لك', w: 5 },
      { p: 'تعذر التحقق من أن الحساب ملك لك', w: 4 },
      { p: 'لم نتمكن من التحقق من هويتك', w: 4 },
      { p: 'couldn t verify this account belongs to you', w: 5, d: 1 },
      { p: 'could not verify this account belongs to you', w: 5 },
      { p: 'couldn t verify it s you', w: 4 },
      { p: 'google couldn t verify', w: 3 }
    ] },
    { state: 'hold', screen: 'hold', phrases: [
      { p: 'تأخير أمني', w: 5, d: 1 },
      { p: 'طلبك قيد المراجعة', w: 4 },
      { p: 'قيد المراجعة الأمنية', w: 4 },
      { p: 'security hold', w: 5, d: 1 },
      { p: 'your recovery request is delayed', w: 5 },
      { p: 'reviewing your request', w: 4 },
      { p: 'this may take a few days', w: 2 }
    ] },
    { state: 'wait_7d', screen: 'wait_7d', phrases: [
      { p: 'غيرت رقم الاسترداد', w: 4 },
      { p: 'غيرت معلومات الاسترداد مؤخرا', w: 5 },
      { p: 'تغيير معلومات الاسترداد', w: 4 },
      { p: 'recently changed your recovery phone', w: 5 },
      { p: 'you changed your recovery email', w: 4 },
      { p: 'انتظر 7 أيام', w: 3 },
      { p: 'wait 7 days', w: 3 }
    ] },
    { state: 'account_not_found', screen: 'account_not_found', phrases: [
      { p: 'تعذر العثور على حسابك على google', w: 5, d: 1 },
      { p: 'لم نتمكن من العثور على حسابك', w: 5 },
      { p: 'العثور على حسابك', w: 4, d: 1 },
      { p: 'العثور على حساب google', w: 3 },
      { p: 'تعذر العثور على حساب google', w: 4 },
      { p: 'الحساب غير موجود', w: 4 },
      { p: 'couldn t find your google account', w: 5, d: 1 },
      { p: 'could not find your google account', w: 5 },
      { p: 'account not found', w: 4 }
    ] },
    { state: 'password', screen: 'forgot_password', phrases: [
      { p: 'نسيت كلمة المرور', w: 4 },
      { p: 'أدخل كلمة المرور', w: 4 },
      { p: 'كلمة المرور الخاصة بك', w: 3 },
      { p: 'لإدخال كلمة المرور', w: 3 },
      { p: 'forgot password', w: 4 },
      { p: 'enter your password', w: 4 },
      { p: 'show password', w: 2 }
    ] },
    { state: 'lost_2sv', screen: 'second_step', phrases: [
      { p: 'التحقق بخطوتين', w: 4 },
      { p: '2 step verification', w: 4 },
      { p: 'تحقق بخطوتين', w: 3 },
      { p: 'للتحقق من هويتك', w: 3 },
      { p: 'verify it s you', w: 3 }
    ] },
    { state: 'sign_in_chooser', screen: 'sign_in_chooser', phrases: [
      { p: 'اختر طريقة تسجيل الدخول', w: 6, d: 1 },
      { p: 'choose how you want to sign in', w: 6, d: 1 },
      { p: 'اضغط نعم على هاتفك', w: 4 },
      { p: 'اضغط على نعم على هاتفك أو جهازك اللوحي', w: 4 },
      { p: 'tap yes on your phone', w: 4 },
      { p: 'استخدام هاتفك أو جهازك اللوحي للحصول على رمز أمان', w: 4 },
      { p: 'use your phone or tablet to get a security code', w: 4 },
      { p: 'مفتاح الأمان', w: 2 },
      { p: 'security key', w: 2 },
      { p: 'مفتاح المرور', w: 2 },
      { p: 'passkey', w: 2 },
      { p: 'تجربة طريقة أخرى', w: 3 },
      { p: 'try another way', w: 3 }
    ] },
    { state: 'prompt_unreachable', screen: 'prompt_unreachable', phrases: [
      { p: 'لا يمكن الوصول إلى جهازك', w: 5, d: 1 },
      { p: 'تعذر الوصول إلى هاتفك', w: 5, d: 1 },
      { p: 'تعذر الوصول إلى جهازك', w: 5, d: 1 },
      { p: 'device can t be reached', w: 5, d: 1 },
      { p: 'can t reach your device', w: 5 },
      { p: 'cannot reach your device', w: 5 },
      { p: 'اضغط نعم على هاتفك أو جهازك اللوحي', w: 3 }
    ] },
    { state: 'no_security_key', screen: 'no_security_key', phrases: [
      { p: 'no security keys registered to your account', w: 5, d: 1 },
      { p: 'you appear to have no security keys registered', w: 5, d: 1 },
      { p: 'register a new security key', w: 4 },
      { p: 'choose another second step for verification', w: 4 },
      { p: 'go to myaccount google com security on another device', w: 4 },
      { p: 'يبدو أنه لا توجد مفاتيح أمان مسجلة', w: 5, d: 1 },
      { p: 'لا توجد مفاتيح أمان مسجلة على حسابك', w: 5, d: 1 },
      { p: 'مفيش مفاتيح امان مسجلة', w: 4 },
      { p: 'تسجيل مفتاح أمان جديد', w: 4 },
      { p: 'اختيار خطوة تحقق ثانية', w: 4 }
    ] },
    { state: 'no_method', screen: 'no_method', phrases: [
      { p: 'مفيش ولا واحدة من التلاتة', w: 5, d: 1 },
      { p: 'ولا واحدة منهم شغالة', w: 4 },
      { p: 'كلهم مش شغالين', w: 4 },
      { p: 'مفيش حاجة منهم شغالة', w: 4 },
      { p: 'none of them works', w: 5, d: 1 },
      { p: 'none of these work', w: 4 }
    ] },
    { state: 'passkey_lost', screen: 'passkey_missing', phrases: [
      { p: 'مفتاح المرور غير متاح', w: 4 },
      { p: 'لا يمكن استخدام مفتاح المرور', w: 4 },
      { p: 'passkey isn t available', w: 4 },
      { p: 'passkey is not available', w: 4 },
      { p: 'لم يتم العثور على مفتاح المرور', w: 4 }
    ] },
    { state: 'disabled_unknown', screen: 'disabled', phrases: [
      { p: 'تم تعطيل حسابك', w: 5, d: 1 },
      { p: 'حسابك معطل', w: 5 },
      { p: 'تم إيقاف حسابك', w: 4 },
      { p: 'your account has been disabled', w: 5, d: 1 },
      { p: 'your account is disabled', w: 5 },
      { p: 'account disabled', w: 4 }
    ] },
    { state: 'disabled_policy', screen: 'disabled', set: { disableReason: 'policy' }, phrases: [
      { p: 'بسبب انتهاك سياسات', w: 5, d: 1 },
      { p: 'انتهاك سياسات google', w: 5 },
      { p: 'سياسة الاستخدام', w: 3 },
      { p: 'violation of our policies', w: 5, d: 1 },
      { p: 'policy violation', w: 5 },
      { p: 'terms of service', w: 3 }
    ] },
    { state: 'deleted_recent', screen: 'deleted', phrases: [
      { p: 'تم حذف حسابك', w: 5, d: 1 },
      { p: 'هذا الحساب تم حذفه', w: 5 },
      { p: 'حذف حساب google', w: 4 },
      { p: 'your account was deleted', w: 5, d: 1 },
      { p: 'this account was deleted', w: 5 },
      { p: 'حذفت حسابك مؤخرا', w: 4 },
      { p: 'تم حذف الحساب', w: 4 },
      { p: 'حذف هذا الحساب', w: 3 },
      { p: 'account deleted', w: 4 }
    ] },
    { state: 'hacked', screen: 'changed', phrases: [
      { p: 'تم تغيير معلومات حسابك', w: 5, d: 1 },
      { p: 'تغيرت معلومات حسابك', w: 5 },
      { p: 'your account information was changed', w: 5, d: 1 },
      { p: 'someone has your password', w: 5 },
      { p: 'نشاط غير معتاد', w: 3 },
      { p: 'unusual activity', w: 3 }
    ] },
    { state: 'age', screen: 'age', phrases: [
      { p: 'تأكيد عمرك', w: 5, d: 1 },
      { p: 'confirm your age', w: 5, d: 1 },
      { p: 'متطلبات العمر', w: 4 },
      { p: 'age requirements', w: 4 },
      { p: 'يجب أن يكون عمرك', w: 4 },
      { p: 'لابد أن يكون عمرك', w: 4 }
    ] },
    { state: 'workspace', screen: 'workspace', phrases: [
      { p: 'حساب العمل أو المدرسة', w: 5, d: 1 },
      { p: 'work or school account', w: 5, d: 1 },
      { p: 'اتصل بالمسؤول', w: 4 },
      { p: 'contact your administrator', w: 4 },
      { p: 'حساب مؤسسة', w: 3 }
    ] },
    { state: 'sign_in_start', screen: '', phrases: [
      { p: 'البريد الإلكتروني أو الهاتف', w: 5, d: 1 },
      { p: 'email or phone', w: 5, d: 1 },
      { p: 'استخدام حسابك في google', w: 4 },
      { p: 'use your google account', w: 4 },
      { p: 'هل نسيت البريد الإلكتروني', w: 4 },
      { p: 'forgot email', w: 4 },
      { p: 'إنشاء حساب', w: 2 },
      { p: 'create account', w: 2 }
    ] }
  ];

  /* The manual path through the app's own chooser for each state. */
  var PATHS = {
    too_many: { fork: 'yes', screen: 'too_many' },
    not_verified: { fork: 'yes', screen: 'not_verified' },
    hold: { fork: 'yes', screen: 'hold' },
    wait_7d: { fork: 'yes', screen: 'wait_7d' },
    account_not_found: { fork: 'unknown', screen: 'account_not_found' },
    password: { fork: 'no', screen: 'forgot_password' },
    lost_2sv: { fork: 'yes', screen: 'second_step' },
    sign_in_chooser: { fork: 'yes', screen: 'sign_in_chooser' },
    prompt_unreachable: { fork: 'yes', screen: 'prompt_unreachable' },
    passkey_lost: { fork: 'yes', screen: 'passkey_missing' },
    no_method: { fork: 'yes', screen: 'no_method' },
    no_security_key: { fork: 'yes', screen: 'no_security_key' },
    factor_available: { fork: 'yes', screen: 'sign_in_chooser' },
    disabled_unknown: { fork: 'unknown', screen: 'disabled' },
    disabled_policy: { fork: 'unknown', screen: 'disabled', extra: 'disabled_policy' },
    deleted_recent: { fork: 'unknown', screen: 'deleted' },
    deleted_old: { fork: 'unknown', screen: 'deleted', extra: 'deleted_old' },
    hacked: { fork: 'unknown', screen: 'changed' },
    age: { fork: 'unknown', screen: 'age' },
    workspace: { fork: 'unknown', screen: 'workspace' },
    sign_in_start: { fork: '', screen: '' }
  };

  /* ---------------- matching ---------------- */

  /* Tesseract often runs two Arabic words together ("تسجيلالدخول"). Splitting
     them back needs a vocabulary, which the signature library already provides. */
  var EXTRA_VOCAB = ('تسجيل الدخول الحساب البريد الالكتروني الهاتف كلمه المرور رمز الامان التحقق جهازك اللوحي هاتفك بضع ساعات محاولات ' +
    'تعذر تم حذف تعطيل معطل قيد المراجعه الوصول العثور حسابك التالي اعاده المحاوله الارسال تجربه طريقه اخري مخترق نشاط معتاد ' +
    'حساب جوجل مرحبا بك ادخل اضغط نعم علي او الي من في هل نسيت انشاء حسابك معلومات تغيير استرداد الاسترداد رقم ايميل الجهاز ' +
    'هذا هذه يمكنك استخدام الحسابك بشكل صحيح تاكيد عمرك متطلبات العمر سياسات انتهاك الشروط الخصوصيه المساعده البنود').split(' ');
  var VOCAB = (function () {
    var set = Object.create(null);
    function add(w) { if (w && w.length > 1) set[w] = 1; }
    EXTRA_VOCAB.forEach(function (w) { add(normText(w)); });
    SCREEN_SIGS.forEach(function (sig) {
      sig.phrases.forEach(function (ph) { normText(ph.p).split(' ').forEach(add); });
    });
    return set;
  })();

  function deglue(text) {
    var toks = normText(text).split(' ');
    var out = [];
    toks.forEach(function (w) {
      if (!w || w.length < 7 || VOCAB[w]) { if (w) out.push(w); return; }
      for (var i = 2; i <= w.length - 2; i++) {
        var a = w.slice(0, i), b = w.slice(i);
        if (VOCAB[a] && VOCAB[b]) { out.push(a); out.push(b); return; }
      }
      out.push(w);
    });
    return out.join(' ');
  }

  var SIGS = SCREEN_SIGS.map(function (s) {
    var phrases = s.phrases.map(function (x) {
      return { toks: normText(x.p).split(' ').filter(informative), w: x.w, d: !!x.d, raw: x.p };
    }).filter(function (x) { return x.toks.length > 0; });
    var total = phrases.reduce(function (a, x) { return a + x.w; }, 0);
    return { state: s.state, screen: s.screen, set: s.set || null, phrases: phrases, total: total };
  });

  function tokenIndex(textTokens) {
    /* Every distinct phrase word is matched once against the text, then reused. */
    var cache = Object.create(null);
    return function positions(word) {
      if (cache[word]) return cache[word];
      var out = [];
      for (var i = 0; i < textTokens.length; i++) if (sameWord(textTokens[i], word)) out.push(i);
      cache[word] = out;
      return out;
    };
  }

  /* How much of one phrase is present, and how tightly it sits together. */
  function phraseScore(toks, find) {
    var n = toks.length;
    if (!n) return 0;
    var hits = [];
    for (var i = 0; i < n; i++) hits.push(find(toks[i]));
    var any = false;
    for (i = 0; i < n; i++) if (hits[i].length) { any = true; break; }
    if (!any) return 0;
    var best = 0;
    var span = n + 2;
    for (i = 0; i < n; i++) {
      for (var h = 0; h < hits[i].length; h++) {
        var start = hits[i][h], seen = 0;
        for (var k = 0; k < n; k++) {
          var list = hits[k];
          for (var q = 0; q < list.length; q++) if (list[q] >= start && list[q] <= start + span) { seen++; break; }
        }
        if (seen > best) best = seen;
      }
    }
    var coverage = best / n;
    /* One stray word is not a phrase: require most of it, in one place. */
    if (coverage < 0.6) return 0;
    return coverage;
  }

  /* All the words of a phrase, next to each other, in the text. */
  function contiguous(toks, textTokens) {
    var n = toks.length;
    for (var i = 0; i + n <= textTokens.length; i++) {
      var ok = true;
      for (var j = 0; j < n; j++) if (!sameWord(textTokens[i + j], toks[j])) { ok = false; break; }
      if (ok) return true;
    }
    return false;
  }

  function scoreScreens(rawText) {
    var t = deglue(rawText);
    if (!t) return [];
    var toks = t.split(' ');
    if (toks.length < 3) return [];
    var toksF = toks.filter(informative);
    var glued = toksF.join('');
    var find = tokenIndex(toks);
    var out = [];
    SIGS.forEach(function (sig) {
      var matchedW = 0, matched = [], decisive = 0;
      sig.phrases.forEach(function (ph) {
        var c = phraseScore(ph.toks, find);
        /* The whole phrase, with no spaces at all, is an even stronger sign. */
        if (c < 1 && glued.indexOf(ph.toks.join('')) >= 0) c = 1;
        if (c > 0) {
          matchedW += ph.w * c;
          if (ph.d && (contiguous(ph.toks, toksF) || glued.indexOf(ph.toks.join('')) >= 0)) decisive = 1;
          matched.push({ text: ph.raw, w: ph.w, c: c });
        }
      });
      if (matchedW <= 0) return;
      var score = Math.min(0.85, matchedW / 7);
      /* The screen's own headline, read as one unbroken run, names the state on
         its own and outranks a state that only matched shared option labels. */
      if (decisive) score = Math.max(score, 0.9);
      var strongest = matched.reduce(function (a, m) { return Math.max(a, m.w * m.c); }, 0);
      if (strongest < 2) score = Math.min(score, 0.3);
      out.push({ state: sig.state, screen: sig.screen, set: sig.set, score: score, decisive: decisive, weight: matchedW, matched: matched });
    });
    out.sort(function (a, b) {
      return (b.decisive - a.decisive) || (b.score - a.score) || (b.weight - a.weight);
    });
    return out;
  }

  /* ---------------- facts + engine ---------------- */

  function clone(f) {
    var c = {};
    for (var k in f) c[k] = f[k];
    c.steps = {};
    for (var s in f.steps) c.steps[s] = f.steps[s];
    c.choiceStatus = {};
    for (var cs in f.choiceStatus) c.choiceStatus[cs] = f.choiceStatus[cs];
    return c;
  }

  /* Resolve a signature through the existing state engine, so the answer is the
     same state the manual chooser would produce. */
  function resolve(sig, base) {
    var f = base ? clone(base) : I.blank();
    if (sig.set) for (var k in sig.set) f[k] = sig.set[k];
    if (sig.screen) I.applyScreen(f, sig.screen);
    var d = I.derive(f);
    return { state: d.state || '', question: d.question || '', underlying: d.underlying || '', facts: f };
  }

  /* The fact set the manual chooser produces for a state. */
  function factsForState(state, base) {
    var path = PATHS[state] || {};
    function build(b) {
      var f = b ? clone(b) : I.blank();
      if (path.fork) I.applyPasswordFork(f, path.fork);
      /* factor_available is shown from the user's own factors, not from a screen. */
      if (path.screen && state !== 'factor_available') I.applyScreen(f, path.screen);
      if (state === 'disabled_policy') f.disableReason = 'policy';
      if (state === 'deleted_old') { f.status = 'deleted'; f.deleteAgeDays = 45; }
      if (state === 'deleted_recent') f.status = 'deleted';
      if (state === 'passkey_lost') { f.deviceReset = 'yes'; f.steps.passkey = 'lost'; }
      if (state === 'lost_2sv') f.steps.prompt = 'lost';
      if (state === 'factor_available' && b) f.steps = b.steps;
      if (state === 'sign_in_start') f.signal = true;
      return f;
    }
    var f = build(base || null);
    if (I.derive(f).state !== state) f = build(null);
    return f;
  }

  function engineState(base) {
    var d = I.derive(base);
    return { state: d.state || '', question: d.question || '', underlying: d.underlying || '', raw: d };
  }

  var CONF = { high: 0.8, medium: 0.5 };

  function label(conf) {
    if (conf >= CONF.high) return 'high';
    if (conf >= CONF.medium) return 'medium';
    return 'low';
  }

  /* ---------------- the one entry point ---------------- */

  function identify(rawText, opts) {
    opts = opts || {};
    var text = String(rawText || '');
    var ranked = scoreScreens(text);
    var deglued = deglue(text);
    var base = I.facts(deglued && deglued !== normText(text) ? text + '\n' + deglued : text);
    if (opts.fork) I.applyPasswordFork(base, opts.fork);
    var eng = engineState(base);

    var candidates = ranked.slice(0, 4).map(function (c) {
      var r = resolve(c, base);
      return {
        state: r.state || c.state, screen: c.screen, score: c.score,
        matched: c.matched.slice(0, 4).map(function (m) { return m.text; }),
        underlying: r.underlying || ''
      };
    }).filter(function (c) { return c.state; });
    /* Keep one entry per state, best score first. */
    var seen = {};
    candidates = candidates.filter(function (c) {
      if (seen[c.state]) return false;
      seen[c.state] = 1; return true;
    });

    var top = candidates[0] || null;
    var es = eng.state;
    var agree = false, conflict = '';
    if (es && top) {
      if (top.state === es) agree = true;
      else if (eng.underlying && top.state === eng.underlying) agree = true;
      else if (top.score >= 0.5) conflict = top.state;
    }

    var state = '', conf = 0, source = '';
    if (es && top && agree) { state = es; conf = 0.6 + 0.35 * Math.min(1, top.score); source = 'both'; }
    else if (es && conflict) { state = es; conf = opts.trustEngine ? 0.58 : 0.42; source = 'engine'; }
    else if (es) { state = es; conf = 0.68; source = 'engine'; }
    else if (top && top.score >= 0.45) { state = top.state; conf = 0.4 + 0.45 * Math.min(1, top.score); source = 'signature'; }
    else if (top) { state = ''; conf = Math.min(0.4, top.score); source = 'signature'; }

    var resolved = state ? resolve({ state: state, screen: (PATHS[state] && PATHS[state].screen) || '', set: (function () {
      var s = null;
      SIGS.forEach(function (x) { if (x.state === state && x.set) s = x.set; });
      return s;
    })() }, base) : null;

    if (state && resolved && resolved.state && resolved.state !== state) {
      /* The engine corrected the signature (for example a deleted-account age). */
      state = resolved.state;
    }
    var path = PATHS[state] || null;

    return {
      text: text,
      normalized: deglued,
      tokens: deglued ? deglued.split(' ').length : 0,
      state: state,
      confidence: Math.max(0, Math.min(1, conf)),
      level: label(conf),
      source: source,
      agree: agree,
      conflict: conflict,
      engine: { state: es, question: eng.question, underlying: eng.underlying },
      question: state ? '' : (eng.question || ''),
      path: path,
      underlying: resolved ? resolved.underlying : '',
      facts: base,
      candidates: candidates,
      ranked: ranked.slice(0, 4)
    };
  }

  /* Several screenshots of the same problem: read them as one text, in the order
     they were added, and say which screen carried which matched phrase. */
  function identifyMany(texts) {
    var list = (texts || []).map(function (t) { return String(t || ''); });
    var combined = list.filter(function (t) { return t.trim(); }).join('\n\n');
    var r = identify(combined);
    r.perImage = list.map(function (t, i) {
      var top = scoreScreens(t)[0] || null;
      var final = null;
      if (top && top.state !== r.state) {
        scoreScreens(t).forEach(function (c) { if (!final && c.state === r.state) final = c; });
      } else final = top;
      var show = final || top;
      return {
        index: i,
        state: show ? show.state : '',
        score: show ? show.score : 0,
        decides: !!(show && show.state === r.state),
        decisive: !!(show && show.decisive),
        matched: show ? show.matched.slice(0, 3).map(function (m) { return m.text; }) : []
      };
    });
    r.combined = combined;
    return r;
  }

  return {
    identify: identify,
    identifyMany: identifyMany,
    factsForState: factsForState,
    match: scoreScreens,
    prep: prep,
    normText: normText,
    deglue: deglue,
    sameWord: sameWord,
    PATHS: PATHS,
    SIGNATURES: SCREEN_SIGS,
    LEVELS: CONF
  };
})();
