/* Free text -> facts -> one state (or one question). Run: node tests/status.test.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'status.html'), 'utf8');
const m = html.match(/<script id="gra-intake">([\s\S]*?)<\/script>/);
if (!m) { console.error('FAIL: could not find the intake script in status.html'); process.exit(1); }

const sandbox = { console, Date };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/rules.js'), 'utf8'), sandbox);
vm.runInContext(m[1], sandbox);
const I = sandbox.window.GRA_INTAKE;
if (!I) { console.error('FAIL: GRA_INTAKE did not load'); process.exit(1); }

let pass = 0, fail = 0;

function report(name, problems) {
  if (problems.length) { fail++; console.log('FAIL  ' + name + '\n      ' + problems.join('\n      ')); }
  else { pass++; console.log('ok    ' + name); }
}

/* text resolves to one state */
function state(name, text, expected) {
  let d, problems = [];
  try { d = I.derive(I.facts(text)); } catch (e) { return report(name, ['threw ' + e.message]); }
  if (d.state !== expected) problems.push('state ' + JSON.stringify(d.state) + ' != ' + JSON.stringify(expected) + ' (question: ' + (d.question || '-') + ')');
  report(name, problems);
}

/* text cannot be decided without one fact */
function asks(name, text, qid) {
  let d, problems = [];
  try { d = I.derive(I.facts(text)); } catch (e) { return report(name, ['threw ' + e.message]); }
  if (d.question !== qid) problems.push('question ' + JSON.stringify(d.question) + ' != ' + JSON.stringify(qid) + ' (state: ' + (d.state || '-') + ')');
  report(name, problems);
}

/* the extracted facts themselves */
function fact(name, text, expect) {
  let f, problems = [];
  try { f = I.facts(text); } catch (e) { return report(name, ['threw ' + e.message]); }
  Object.keys(expect).forEach(function (k) {
    const want = expect[k];
    const got = k.indexOf('steps.') === 0 ? f.steps[k.slice(6)] : f[k];
    if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(k + '=' + JSON.stringify(got) + ' != ' + JSON.stringify(want));
  });
  report(name, problems);
}

/* answering a question must land on a state */
function answerTo(name, text, qid, key, expected) {
  const f = I.facts(text);
  I.answer(f, qid, key);
  const d = I.derive(f);
  report(name, d.state === expected ? [] : ['after answer ' + qid + '/' + key + ': state ' + JSON.stringify(d.state) + ' != ' + JSON.stringify(expected)]);
}

/* ---- the case the user reported, word for word ---- */
const reported = 'انا كنت فاتح الحساب و فاتح التحقق الثانوي  passkey و جهازي اتفرمط بس معايا كلمه السر و جوجل عايزاني اجيب security key او اضغط من التلفون مع العلم انو نفس التلفون بس مش وثقين في الشبكه و مش راضي يدخلني مع اني معايا الباص بس مفكر جهازي فاتح الحساب و منتظرني ادخل security key او اقبل من الهاتف ده بس الي ظهار لي لو جربت try other way بيقولي مش وثقين في جهازي ايه الحل مش ظاهر في البوابه';

state('reported case, verbatim', reported, 'passkey_lost');
fact('reported case: the facts it extracts', reported, {
  passwordKnown: 'yes', deviceReset: 'yes', networkTrusted: 'no', attemptBlock: 'unknown', 'steps.passkey': 'lost'
});

state('reported case, English',
  'My 2SV is a passkey on my phone, the phone was factory reset, I know my password, Google asks me for a security key or to approve on the phone, the network is not trusted, and Try another way shows nothing else',
  'passkey_lost');

state('short version', 'التحقق الثانوي passkey والجهاز اتعمل له فورمات ومفيش طريقة تانية', 'passkey_lost');
state('new phone instead of reset', 'الـ passkey كان على موبايل قديم وانا جبت تليفون جديد ومفيش طريقة تانية', 'passkey_lost');

/* ---- facts drive it, not phrases ---- */
state('passkey on a phone they still have -> a way in', 'عندي passkey على التليفون بس مش فاكر الباسورد', 'factor_available');
fact('passkey still on the device is usable', 'عندي passkey على التليفون بس مش فاكر الباسورد', { 'steps.passkey': 'yes', deviceReset: 'no' });
asks('passkey that stopped working, no other method -> ask about the device', 'الـ passkey مش شغال ومفيش طريقة تانية على الحساب', 'deviceReset');
answerTo('...answering "it was reset" lands on the passkey state', 'الـ passkey مش شغال ومفيش طريقة تانية على الحساب', 'deviceReset', 'reset', 'passkey_lost');
answerTo('...answering "I still have it" lands on a way in', 'الـ passkey مش شغال ومفيش طريقة تانية على الحساب', 'deviceReset', 'kept', 'factor_available');

state('reset, but backup codes in hand', 'الجهاز اتعمل له فورمات والـ passkey كان عليه، بس معايا رموز احتياطية', 'factor_available');
fact('reset + backup codes: the passkey is gone, the codes are usable', 'الجهاز اتعمل له فورمات والـ passkey كان عليه، بس معايا رموز احتياطية', { 'steps.passkey': 'lost', 'steps.backup_codes': 'yes' });
state('reset, but a laptop is still signed in', 'الجهاز اتعمل له فورمات والـ passkey كان عليه، بس معايا لابتوب لسه داخل بالحساب', 'factor_available');

state('security key Google asks for is one the account has and they do not', 'جوجل عايزاني اجيب security key ومش معايا واحد', 'lost_2sv');
fact('...so it is recorded as gone, not held', 'جوجل عايزاني اجيب security key ومش معايا واحد', { 'steps.security_key': 'lost', googleAsksFor: 'security_key' });

state('forgotten password, verification phone gone', 'نسيت الباسورد ومش معايا الموبايل بتاع التحقق', 'lost_2sv');
fact('...the SMS method is gone, not absent', 'نسيت الباسورد ومش معايا الموبايل بتاع التحقق', { 'steps.sms': 'lost', phoneLost: 'yes' });

/* ---- the older states still resolve ---- */
state('forgotten password only', 'نسيت الباسورد', 'password');
state('deleted a few days ago', 'الحساب اتحذف من 3 ايام', 'deleted_recent');
state('deleted with Arabic-Indic digits', 'الحساب اتحذف من ٣ أيام', 'deleted_recent');
state('deleted yesterday', 'الحساب اتحذف امبارح', 'deleted_recent');
state('deleted long ago', 'الحساب اتحذف من شهرين', 'deleted_old');
state('disabled', 'الحساب معطل ومش راضي يفتح', 'disabled_unknown');
state('hacked', 'حد هكر حسابي وغير الباسورد', 'hacked');
state('could not verify', 'جوجل بتقول مش قادرة تتأكد إني أنا', 'not_verified');
state('work account', 'حساب الشغل مش راضي يفتح', 'workspace');
state('age disablement', 'الحساب معطل بسبب السن', 'age');
asks('no useful detail -> ask about the account state', 'اهلا', 'status');
asks('empty text -> ask about the account state', '', 'status');

/* ---- the attempt block ---- */
const blockMsg = 'تعذّر إتمام محاولات كثيرة — غير متاح نتيجة إخفاق العديد من المحاولات. يُرجى إعادة المحاولة مرة أخرى بعد بضع ساعات.';
state('the block message, as the user saw it', blockMsg, 'too_many');
state('the block message, English', 'Google says this option is unavailable because of too many failed attempts, try again in a few hours', 'too_many');
state('block plus the passkey story -> the block wins', 'الـ passkey راح مع فورمات الجهاز وجربت try another way ومفيش حاجة، ودلوقتي جوجل بتقول غير متاح نتيجة إخفاق العديد من المحاولات جرب بعد بضع ساعات', 'too_many');

/* ---- one question instead of a guess ---- */
asks('only "I cannot get in" -> ask about the account state', 'مش عارف أدخل حسابي خالص', 'status');
state('"the code never arrives" -> the SMS method exists and is not working', 'الكود مش واصل ومش عارف أعمل إيه', 'lost_2sv');
function answerAsks(name, text, qid, key, expectedQ) {
  const f = I.facts(text);
  I.answer(f, qid, key);
  const d = I.derive(f);
  report(name, d.question === expectedQ ? [] : ['after answer ' + qid + '/' + key + ': question ' + JSON.stringify(d.question) + ' != ' + JSON.stringify(expectedQ) + ' (state: ' + (d.state || '-') + ')']);
}
answerAsks('answering "working" -> ask for the password', 'مش عارف أدخل حسابي خالص', 'status', 'active', 'password');

/* ---- a messy multi-sentence description ---- */
const messy = 'بص يا سيدي، أنا حسابي بقاله 5 سنين، فاتح عليه التحقق بخطوتين من زمان، وكان فيه authenticator على تليفوني القديم، والتليفون ده اتعمل له فورمات الشهر اللي فات. الباسورد فاكره كويس. جربت أدخل، جوجل طلبت مني الكود، قلت Try another way، مش لاقي أي حاجة تانية غير رسالة إن الشبكة مش موثوقة. وأول امبارح جربت كتير جدا وظهرت لي رسالة محاولات كثيرة وقالت جرب بعد بضع ساعات. أعمل إيه؟';
state('messy description -> the block that is stopping them now', messy, 'too_many');
fact('messy description: the facts behind it', messy, {
  passwordKnown: 'yes', deviceReset: 'yes', networkTrusted: 'no', attemptBlock: 'yes', 'steps.authenticator': 'lost'
});

const messy2 = 'أنا مش فاكر الباسورد، والتحقق بخطوتين كان على تليفون قديم اتعمله فورمات، ومش لاقي أي طريقة تانية على الحساب، والحساب نفسه شغال';
state('messy without the block -> the passkey/authenticator case', messy2, 'lost_2sv');

/* ---- screen-first: pick the screen, get the state ---- */
function screenTo(name, id, sub, expected) {
  const f = I.blank();
  const ask = I.applyScreen(f, id);
  if (ask && sub) I.answer(f, ask, sub);
  const d = I.derive(f);
  report(name, d.state === expected ? [] : ['screen ' + id + (sub ? '/' + sub : '') + ': state ' + JSON.stringify(d.state) + ' (question ' + (d.question || '-') + ') != ' + JSON.stringify(expected)]);
}
screenTo('screen: too many attempts', 'too_many', null, 'too_many');
screenTo('screen: could not verify', 'not_verified', null, 'not_verified');
screenTo('screen: second step, asks for a passkey -> one question about the device', 'second_step', 'passkey', undefined);
(function () {
  const f = I.blank();
  const q1 = I.applyScreen(f, 'second_step');
  I.answer(f, q1, 'passkey');
  const d1 = I.derive(f);
  report('...that question is the device one', d1.question === 'deviceReset' ? [] : ['question ' + d1.question + ' != deviceReset']);
  I.answer(f, 'deviceReset', 'reset');
  const d2 = I.derive(f);
  report('...and "it was reset" lands on the passkey state', d2.state === 'passkey_lost' ? [] : ['state ' + d2.state + ' != passkey_lost']);
})();
screenTo('screen: second step, asks for an SMS code', 'second_step', 'sms', 'lost_2sv');
screenTo('screen: try another way, nothing else -> one question', 'try_another', 'none', undefined);
screenTo('screen: try another way, backup codes', 'try_another', 'backup_codes', 'factor_available');
screenTo('screen: disabled', 'disabled', null, 'disabled_unknown');
screenTo('screen: deleted', 'deleted', null, 'deleted_recent');
screenTo('screen: account info changed', 'changed', null, 'hacked');
screenTo('screen: security hold', 'hold', null, 'hold');
screenTo('screen: wrong password, no second step', 'wrong_password', null, 'password');

function check(name, fn) {
  try { fn(); report(name, []); } catch (e) { report(name, [e.message]); }
}
const assert = require('node:assert/strict');
const mixed = [
  'Choose how you want to sign in:',
  'Use your Security Key (Can’t find an eligible device)',
  'Tap Yes on your phone or tablet (Device can’t be reached right now)',
  'Use your phone or tablet to get a security code (even if it’s offline)',
  'Try another way'
].join('\n');
check('chooser: English mixed availability, no warning only affects offline code', () => {
  const f = I.facts(mixed), d = I.derive(f);
  assert.equal(d.state, 'sign_in_chooser');
  assert.equal(f.choiceStatus.security_key, 'no_device');
  assert.equal(f.choiceStatus.prompt, 'unreachable');
  assert.equal(f.choiceStatus.offline_code, 'try');
  assert.equal(I.usableSteps(f).length, 0);
  assert.equal(Array.from(d.available).join(','), 'offline_code');
  assert.equal(d.recommended, 'offline_code');
});
check('chooser: Arabic mixed availability', () => {
  const f = I.facts('اختر طريقة تسجيل الدخول: مفتاح الأمان لم يتم العثور على جهاز مؤهل. اضغط نعم: تعذر الوصول إلى جهاز. كود أمان من الهاتف بدون اتصال. تجربة طريقة أخرى');
  assert.equal(f.choiceStatus.security_key, 'no_device');
  assert.equal(f.choiceStatus.prompt, 'unreachable');
  assert.equal(I.derive(f).recommended, 'offline_code');
});
check('chooser: all marked unavailable, no fallback factor is invented', () => {
  const f = I.facts(mixed.replace('Try another way', 'Unavailable. All options are unavailable. Try another way'));
  const d = I.derive(f);
  assert.equal(f.choiceStatus.offline_code, 'blocked');
  assert.equal(d.allBlocked, true);
  assert.equal(d.available.length, 0);
  assert.equal(d.recommended, '');
});
check('chooser: missing row never becomes a usable method', () => {
  const f = I.facts(mixed.split('Use your phone or tablet to get')[0] + 'Try another way');
  const d = I.derive(f);
  assert.equal(d.available.length, 0);
  assert.equal(d.allBlocked, false);
  assert.equal(d.options.length, 2);
});
check('chooser: disabled label is not an account-wide disablement', () => {
  const f = I.facts('Choose how you want to sign in: Security key (disabled), SMS (unavailable).');
  assert.notEqual(f.status, 'disabled');
  assert.equal(I.derive(f).state, 'sign_in_chooser');
  assert.equal(I.derive(f).available.length, 0);
});
check('chooser: screen picker allows both branches without inventing availability', () => {
  const f = I.blank();
  I.applyScreen(f, 'sign_in_chooser');
  assert.equal(I.derive(f).state, 'sign_in_chooser');
  assert.equal(I.derive(f).available.length, 0);
  I.setChoice(f, 'security_key', 'no_device');
  I.setChoice(f, 'prompt', 'unreachable');
  f.allChoicesBlocked = true;
  assert.equal(I.derive(f).allBlocked, true);
  I.setChoice(f, 'offline_code', 'try');
  assert.equal(I.derive(f).allBlocked, false);
  assert.equal(I.derive(f).recommended, 'offline_code');
});
check('chooser: every grouped screen still returns a state or question', () => {
  assert.equal(new Set(I.SCREENS.map(s => s.id)).size, I.SCREENS.length);
  for (const screen of I.SCREENS) {
    const f = I.blank(), ask = I.applyScreen(f, screen.id), d = I.derive(f);
    assert.ok(ask || d.state || d.question, screen.id);
  }
});
check('homepage and status page use the same result logic and content', () => {
  assert.equal(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), html);
});
check('unreachable phone prompt alone is not a lost device or a usable factor', () => {
  const f = I.facts('Tap Yes on your phone or tablet. Device can’t be reached right now.');
  assert.equal(I.derive(f).state, 'prompt_unreachable');
  assert.equal(I.derive(f).session, 'unknown');
  assert.equal(f.phoneLost, 'unknown');
  assert.equal(I.usableSteps(f).length, 0);
});
check('unreachable prompt after reset with explicit removal shows alternative path', () => {
  const f = I.facts('Tap Yes. Device can’t be reached right now. I factory reset my phone and the account was removed.');
  assert.equal(I.derive(f).state, 'prompt_unreachable');
  assert.equal(I.derive(f).session, 'no');
});
check('unreachable prompt in the mixed chooser doesn’t hide the alternative', () => {
  const f = I.facts(mixed);
  assert.equal(I.derive(f).state, 'sign_in_chooser');
  assert.equal(I.derive(f).recommended, 'offline_code');
});
check('password first: no diagnostic choices before the first decision', () => {
  assert.equal(I.screenGroups('').length, 0);
});
check('password yes: 2-step first, wrong password and account states still reachable', () => {
  const groups = I.screenGroups('yes');
  assert.equal(groups[0].id, 'second');
  const screens = groups.flatMap(g => g.screens.map(s => s.id));
  for (const id of ['sign_in_chooser', 'prompt_unreachable', 'wrong_password', 'disabled']) assert.ok(screens.includes(id), id);
  const f = I.applyPasswordFork(I.blank(), 'yes');
  assert.equal(f.passwordKnown, 'yes');
  assert.equal(I.applyScreen(f, 'second_step'), 'whichStep');
  I.applyScreen(f, 'wrong_password');
  assert.equal(I.derive(f).state, 'password');
});
check('password no: recovery first, 2-step choices not in the branch', () => {
  const groups = I.screenGroups('no');
  assert.equal(groups[0].id, 'password');
  assert.ok(groups.some(g => g.id === 'recovery'));
  assert.ok(!groups.some(g => g.id === 'second'));
  const f = I.applyPasswordFork(I.blank(), 'no');
  assert.equal(f.passwordKnown, 'no');
  I.applyScreen(f, 'forgot_password');
  assert.equal(I.derive(f).state, 'password');
});
check('password unsure: every screen still reachable, no password fact invented', () => {
  const groups = I.screenGroups('unknown');
  assert.equal(groups.flatMap(g => g.screens).length, I.SCREENS.length);
  assert.equal(I.applyPasswordFork(I.blank(), 'unknown').passwordKnown, 'unknown');
});
check('password fork does not override explicit evidence from free text', () => {
  const f = I.applyPasswordFork(I.facts('I forgot my password'), 'yes');
  assert.equal(f.passwordKnown, 'no');
  assert.equal(I.derive(f).state, 'password');
});
const attemptMessage = 'تعذّر إتمام محاولات كثيرة. غير متاح نتيجة إخفاق العديد من المحاولات. يُرجى إعادة المحاولة مرة أخرى بعد بضع ساعات.';
check('mixed screens: the active attempt block wins in either pasted order', () => {
  for (const text of [attemptMessage + '\n' + mixed, mixed + '\n' + attemptMessage]) {
    const f = I.facts(text), d = I.derive(f);
    assert.equal(d.state, 'too_many');
    assert.equal(d.underlying, 'sign_in_chooser');
    assert.equal(f.choiceStatus.security_key, 'no_device');
    assert.equal(f.choiceStatus.prompt, 'unreachable');
    assert.equal(f.choiceStatus.offline_code, 'try');
    assert.equal(I.usableSteps(f).length, 0);
  }
});
check('mixed screens: unreachable prompt remains the underlying cause without a chooser', () => {
  const f = I.facts('Tap Yes. Device can’t be reached right now. ' + attemptMessage);
  assert.equal(I.derive(f).state, 'too_many');
  assert.equal(I.derive(f).underlying, 'prompt_unreachable');
});
check('mixed screens: a block reported cleared no longer outranks the current chooser', () => {
  const f = I.facts('The too many attempts message has cleared. ' + mixed);
  assert.equal(I.derive(f).state, 'sign_in_chooser');
});
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
