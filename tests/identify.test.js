/* Screen text (from OCR or typed) -> one state, confidence and entry path.
   Run: node tests/identify.test.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'status.html'), 'utf8');

const sandbox = { console, Date };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/rules.js'), 'utf8'), sandbox);
const intake = html.match(/<script id="gra-intake">([\s\S]*?)<\/script>/);
if (!intake) { console.error('FAIL: could not find the intake script in status.html'); process.exit(1); }
vm.runInContext(intake[1], sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/state-concepts.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/screen-signatures.js'), 'utf8'), sandbox);

const I = sandbox.window.GRA_INTAKE;
const X = sandbox.window.GRA_IDENTIFY;
if (!X) { console.error('FAIL: GRA_IDENTIFY did not load'); process.exit(1); }

let pass = 0, fail = 0;
function report(name, problems) {
  if (problems.length) { fail++; console.log('FAIL  ' + name + '\n      ' + problems.join('\n      ')); }
  else { pass++; console.log('ok    ' + name); }
}
function check(name, fn) {
  const problems = [];
  try { fn(problems); } catch (e) { problems.push('threw ' + e.message); }
  report(name, problems);
}
function eq(problems, label, got, want) {
  if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(label + ' ' + JSON.stringify(got) + ' != ' + JSON.stringify(want));
}

/* A screen as OCR returns it: diacritics, bidi marks, run-together words. */
function identify(text, opts) { return X.identify(text, opts || {}); }

/* ---------------- the screens people actually photograph ---------------- */

const OCR_SCREENS = {
  'too many attempts (Arabic, run-together words)':
    ['Google\nنظرًا لوجود عدد كبير من المحاولات غير الناجحة, لايمكنك\nتسجيل الدخول إلى هذا الحسابالآن.\nجرّب مرة أخرى بعد بضعساعات.\nتجربة طريقةأخرى',
      'too_many'],
  'sign-in chooser (Arabic, glued words and bidi marks)':
    ['Google\n\u200fاختر طريقة تسجيلالدخول\u200e\n\u200fاضغط على «نعم» على هاتفك أوجهازك\u200e\n\u200fاستخدام هاتفك أو جهازك اللوحيللحصول على رمزأمان\u200e\n\u200fمفتاحالأمان\u200e\n\u200fتجربة طريقةأخرى\u200e',
      'sign_in_chooser'],
  'prompt cannot reach the device':
    ['Google\nتحقق من هويتك\nاضغط على «نعم» على هاتفك أو جهازك اللوحي\nتعذِّر الوصول إلى جهازك الآن\nإعادة الإرسال\nتجربة طريقة أخرى',
      'prompt_unreachable'],
  'disabled account':
    ['Google\nتم تعطيل حسابك\nلم يعد بإمكانك استخدام هذا الحساب في Google. إذا كنت تعتقد أن هذا خطأ، يمكنك طلب استئناف.',
      'disabled_unknown'],
  'deleted account (heading lost by OCR)':
    ['Google\nلا يمكن استخدام هذا الحساب بعد الآن. إذا حذفت حسابك مؤخرًاء فقد تتمكّن من استرداده.',
      'deleted_recent'],
  'security hold':
    ['Google\nطلبك قيد المراجعة\nيخضع طلب استرداد الحساب للمراجعة الأمنية. قد يستغرق ذلك بضعة أيام.',
      'hold'],
  'account not found':
    ['Google\nتعذّر العثور على حسابك على Google\nتأكّد من كتابة البريد الإلكتروني أو رقم الهاتف بشكل صحيح.',
      'account_not_found'],
  'English verification screen':
    ['Google\nCouldn\u2019t verify this account belongs to you\nGoogle couldn\u2019t verify that it\u2019s you. Try again from a device you have used before.',
      'not_verified'],
  'English chooser':
    ['Google\nChoose how you want to sign in\nTap Yes on your phone or tablet\nUse your phone or tablet to get a security code\nSecurity Key\nTry another way',
      'sign_in_chooser'],
  'plain sign-in screen':
    ['Google\nتسجيل الدخول\nالبريد الإلكتروني أو الهاتف\nهل نسيت البريد الإلكتروني؟\nألا تمتلك هذا الكمبيوتر؟ استخدم نافذة التصفح بخصوصية.',
      'sign_in_start']
};

Object.keys(OCR_SCREENS).forEach(function (name) {
  check('screen: ' + name, function (p) {
    const want = OCR_SCREENS[name][1];
    const r = identify(OCR_SCREENS[name][0]);
    eq(p, 'state', r.state, want);
    if (r.level === 'low') p.push('confidence is low: ' + r.confidence.toFixed(2));
    eq(p, 'entry path screen', (r.path || {}).screen, (X.PATHS[want] || {}).screen);
  });
});

/* ---------------- typed descriptions run the same matcher ---------------- */

check('description: forgotten password with an unverifiable account', function (p) {
  const r = identify('نسيت الباسورد ومش معايا الموبايل اللي كان عليه التحقق، وجربت كتير وجوجل بتقول مش قادرة تتأكد إني أنا', { trustEngine: true });
  eq(p, 'state', r.state, 'not_verified');
  if (r.confidence < 0.5) p.push('confidence too low: ' + r.confidence);
});

check('description: passkey lost with a reset phone', function (p) {
  const r = identify('الباسورد معايا بس الـ passkey كان على تليفون اتعمله فورمات، و«تجربة طريقة أخرى» مفيهاش حاجة', { trustEngine: true });
  eq(p, 'state', r.state, 'passkey_lost');
});

check('description: disabled account in the user’s own words', function (p) {
  const r = identify('حسابي اتقفل وبيقولي الحساب معطل، مش عارف السبب', { trustEngine: true });
  eq(p, 'state', r.state, 'disabled_unknown');
});

/* ---------------- the attempt block wins over the screen behind it ---------------- */

check('two screens pasted: the attempt block wins and names the cause', function (p) {
  const text = 'اختر طريقة تسجيل الدخول: اضغط نعم على هاتفك، أو مفتاح الأمان، أو رمز أمان. وبعدها ظهرت رسالة: تعذّر إتمام محاولات كثيرة، جرّب بعد بضع ساعات.';
  const r = identify(text, { trustEngine: true });
  eq(p, 'state', r.state, 'too_many');
  const f = X.factsForState(r.state, r.facts);
  eq(p, 'underlying cause', I.derive(f).underlying, 'sign_in_chooser');
});

check('the same two screens in the other order still give the attempt block', function (p) {
  const text = 'ظهرت رسالة تعذّر إتمام محاولات كثيرة، جرّب بعد بضع ساعات. وقبلها كانت شاشة «اختر طريقة تسجيل الدخول» فيها اضغط نعم على هاتفك ومفتاح الأمان.';
  const r = identify(text, { trustEngine: true });
  eq(p, 'state', r.state, 'too_many');
});

check('chooser with nothing usable lands on the no-method branch', function (p) {
  const r = identify('اختر طريقة تسجيل الدخول: مفتاح الأمان، اضغط نعم على هاتفك، كود أمان من الهاتف. مفيش ولا واحدة من التلاتة شغالة معايا.', { trustEngine: true });
  eq(p, 'state', r.state, 'no_method');
});

check('the no-method state has a card, a path and verified links', function (p) {
  const f = X.factsForState('no_method', null);
  eq(p, 'state', I.derive(f).state, 'no_method');
  eq(p, 'screen', (X.PATHS.no_method || {}).screen, 'no_method');
});

check('a screenshot of the no-security-key screen names that state', function (p) {
  const text = "Google\nCouldn't sign you in\nYou appear to have no security keys registered to your account, and you won't be able to sign in.\nTo sign in on this device, go to myaccount.google.com/security on another device where you're already signed in. In your security settings, you can either: register a new security key, or choose another second step for verification.";
  const r = identify(text);
  eq(p, 'state', r.state, 'no_security_key');
  if (r.level === 'low') p.push('confidence is low: ' + r.confidence.toFixed(2));
});

check('the Arabic wording of that screen resolves too', function (p) {
  const r = identify('يبدو أنه لا توجد مفاتيح أمان مسجلة على حسابك، ولن تتمكن من تسجيل الدخول. انتقل إلى myaccount.google.com/security من جهاز آخر مسجّل الدخول عليه.');
  eq(p, 'state', r.state, 'no_security_key');
});

check('the no-security-key card derives from its own screen', function (p) {
  eq(p, 'state', I.derive(X.factsForState('no_security_key', null)).state, 'no_security_key');
});

/* ---------------- when nothing matches, say so ---------------- */

check('garbage text names no state and lists nothing', function (p) {
  const r = identify('asdf qwe 123 zxc lorem ipsum dolor sit amet');
  eq(p, 'state', r.state, '');
  eq(p, 'level', r.level, 'low');
  if (r.candidates.length) p.push('invented candidates: ' + r.candidates.map(function (c) { return c.state; }).join(','));
});

check('a vague description stays unconfirmed and offers the closest states', function (p) {
  const r = identify('المشكلة في حساب جوجل بتاعي', { trustEngine: true });
  if (r.level === 'high') p.push('claimed high confidence on a vague description');
});

check('an unrelated screen does not become a state', function (p) {
  const r = identify('Google\nصور\nخرائط\nترجمة\nالبحث في الصور');
  eq(p, 'state', r.state, '');
});

/* ---------------- several screenshots of one problem ---------------- */

check('two screenshots: the attempt block wins and each screen is attributed', function (p) {
  const chooser = OCR_SCREENS['sign-in chooser (Arabic, glued words and bidi marks)'][0];
  const block = OCR_SCREENS['too many attempts (Arabic, run-together words)'][0];
  const r = X.identifyMany([chooser, block]);
  eq(p, 'state', r.state, 'too_many');
  eq(p, 'screens read', r.perImage.length, 2);
  eq(p, 'screen 1 read as', r.perImage[0].state, 'sign_in_chooser');
  eq(p, 'screen 2 read as', r.perImage[1].state, 'too_many');
  eq(p, 'screen 2 decides', r.perImage[1].decides, true);
  eq(p, 'screen 1 does not decide', r.perImage[0].decides, false);
  if (!r.perImage[0].matched.length) p.push('screen 1 contributed no phrase');
});

check('the same two screenshots in the other order still give the attempt block', function (p) {
  const chooser = OCR_SCREENS['sign-in chooser (Arabic, glued words and bidi marks)'][0];
  const block = OCR_SCREENS['too many attempts (Arabic, run-together words)'][0];
  const r = X.identifyMany([block, chooser]);
  eq(p, 'state', r.state, 'too_many');
  eq(p, 'screen 1 read as', r.perImage[0].state, 'too_many');
  eq(p, 'screen 2 read as', r.perImage[1].state, 'sign_in_chooser');
});

check('one screenshot behaves exactly like the single-image path', function (p) {
  const text = OCR_SCREENS['security hold'][0];
  const many = X.identifyMany([text]);
  const one = identify(text);
  eq(p, 'state', many.state, one.state);
  eq(p, 'confidence', many.confidence, one.confidence);
});

/* ---------------- the manual entry path ---------------- */

/* sign_in_start is a screen, not a derived state, and factor_available needs the
   user's own factors, so both are checked separately below. */
check('every entry path lands on its own state in the existing engine', function (p) {
  Object.keys(X.PATHS).forEach(function (state) {
    if (state === 'sign_in_start' || state === 'factor_available') return;
    const f = X.factsForState(state, null);
    const got = I.derive(f);
    if (got.state !== state) p.push(state + ' -> ' + (got.state || 'question:' + got.question));
  });
});

check('an available factor keeps the user’s own factors', function (p) {
  const base = I.facts('لسه فيه تليفون داخل بالحساب');
  const f = X.factsForState('factor_available', base);
  const d = I.derive(f);
  eq(p, 'state', d.state, 'factor_available');
  eq(p, 'usable', d.usable, ['signed_in_device']);
});

check('a state with no screen (sign-in start) has no entry path', function (p) {
  eq(p, 'screen', (X.PATHS.sign_in_start || {}).screen, '');
});

/* ---------------- matching mechanics ---------------- */

check('confidence follows how much of the screen was read', function (p) {
  const full = identify(OCR_SCREENS['security hold'][0]);
  const partial = identify('قيد المراجعة');
  if (!(full.confidence > partial.confidence)) p.push('full ' + full.confidence.toFixed(2) + ' <= partial ' + partial.confidence.toFixed(2));
});

check('Arabic letter variants and diacritics do not matter', function (p) {
  const a = identify('تم تعطيل حسابك');
  const b = identify('تَمْ تَعْطِيل حِسَابَك');
  eq(p, 'state a', a.state, 'disabled_unknown');
  eq(p, 'state b', b.state, 'disabled_unknown');
});

check('OCR noise around the words is tolerated', function (p) {
  const r = identify('Google |1|\nتم تعطيل حسابك ]13\nلم يعد بإمكانك استخدام هذا الحساب في 16ا6009.');
  eq(p, 'state', r.state, 'disabled_unknown');
});

check('the matcher is fast enough to run on every keystroke', function (p) {
  const text = OCR_SCREENS['sign-in chooser (Arabic, glued words and bidi marks)'][0];
  const t0 = Date.now();
  for (let i = 0; i < 20; i++) identify(text);
  const per = (Date.now() - t0) / 20;
  if (per > 60) p.push('too slow: ' + per.toFixed(1) + 'ms per call');
});

/* ---------------- inference, not a whitelist ---------------- */

check('a screen the library has never seen still lands on a state, with why', function (p) {
  /* No signature phrase from the library appears here. */
  const r = identify('Google\nحسابك اتعرض لنشاط غريب\nسجّلنا خروجك من كل الأجهزة. غيّر كلمة السر حالًا.', { trustEngine: true });
  eq(p, 'state', r.state, 'hacked');
  if (r.level !== 'high') p.push('level ' + r.level);
  if (!r.reason || !r.reason.ar) p.push('no plain-language reason');
  const carried = (r.candidates[0] || {}).matched || [];
  if (!carried.length) p.push('no phrase given as evidence');
  eq(p, 'reason names the situation', !!(r.reason && r.reason.ar.length > 8), true);
});

check('an English unseen screen infers the same way', function (p) {
  const r = identify('Google\nUnusual activity\nWe signed you out of all devices because someone else may have your password.');
  eq(p, 'state', r.state, 'hacked');
});

check('a close call asks the one detail that settles it', function (p) {
  const r = identify('مش لاقي حسابي وجربت الباسورد كتير', { trustEngine: true });
  if (!r.ambiguous) { p.push('no question asked, state was ' + JSON.stringify(r.state)); return; }
  if (!r.ambiguous.ask.ar || r.ambiguous.ask.ar.length < 8) p.push('question is not specific');
  if (r.ambiguous.states.length < 2) p.push('fewer than two candidates offered');
  if (r.ambiguous.means.length !== r.ambiguous.states.length) p.push('a candidate has no meaning line');
});

check('an input nothing matches decides nothing and asks nothing it cannot back', function (p) {
  const r = identify('Google\nSomething went wrong. Try again later.');
  eq(p, 'state', r.state, '');
  eq(p, 'no candidates invented', r.candidates.length, 0);
  if (r.ambiguous) p.push('asked a question with no candidates to choose between');
});

/* ---------------- the copy the user reads ---------------- */

check('every piece of UI copy is Egyptian colloquial, not MSA', function (p) {
  const page = fs.readFileSync(path.join(root, 'status.html'), 'utf8');
  const blocks = ['STATE_NAMES', 'GROUPS', 'QUESTIONS', 'T', 'STATES'];
  const msa = ['يمكنك', 'إذا كنت', 'اذا كنت', 'بإمكانك', 'بامكانك', 'يرجى', 'يُرجى', 'تعذّر', 'لا يمكن',
    'الخاص بك', 'سيتم', 'لم يتم', 'عليك أن', 'يتعيّن', 'يتعين', 'قم بـ', 'بشكل', 'حيث أن'];
  blocks.forEach(function (name) {
    const at = page.indexOf('var ' + name + ' = {');
    if (at < 0) { p.push('block not found: ' + name); return; }
    const src = braceBlock(page, at);
    /* Text inside «» is Google's own screen wording and stays verbatim. */
    const clean = src.replace(/«[^»]*»/g, '');
    msa.forEach(function (w) {
      if (clean.indexOf(w) >= 0) p.push(name + ' still has MSA: ' + w);
    });
  });
});

function braceBlock(src, at) {
  const start = src.indexOf('{', at);
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (!depth) return src.slice(start, i + 1); }
  }
  return '';
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
