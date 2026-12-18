/* Free-text intake -> one state. Run: node tests/status.test.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'status.html'), 'utf8');
const m = html.match(/<script id="gra-intake">([\s\S]*?)<\/script>/);
if (!m) { console.error('FAIL: could not find the intake script in status.html'); process.exit(1); }

const sandbox = { window: {}, console, Date };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/rules.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/engine.js'), 'utf8'), sandbox);
vm.runInContext(m[1], sandbox);
const I = sandbox.window.GRA_INTAKE;
if (!I) { console.error('FAIL: GRA_INTAKE did not load'); process.exit(1); }

let pass = 0, fail = 0;
function check(name, text, expectState, expectFields) {
  let r, st;
  try {
    r = I.parse(text);
    st = I.statusOf(r.fields);
  } catch (e) {
    fail++; console.log('FAIL  ' + name + ' -> threw ' + e.message); return;
  }
  const problems = [];
  if (st !== expectState) problems.push('state ' + st + ' != ' + expectState);
  Object.keys(expectFields || {}).forEach(function (k) {
    const want = expectFields[k];
    const got = r.fields[k];
    const ok = Array.isArray(want) ? JSON.stringify(got) === JSON.stringify(want) : got === want;
    if (!ok) problems.push(k + '=' + JSON.stringify(got) + ' != ' + JSON.stringify(want));
  });
  if (problems.length) { fail++; console.log('FAIL  ' + name + '\n      ' + problems.join('\n      ') + '\n      hits: ' + r.hits.join(',')); }
  else { pass++; console.log('ok    ' + name); }
}

/* The case the user reported, word for word. */
const reported = 'انا كنت فاتح الحساب و فاتح التحقق الثانوي  passkey و جهازي اتفرمط بس معايا كلمه السر و جوجل عايزاني اجيب security key او اضغط من التلفون مع العلم انو نفس التلفون بس مش وثقين في الشبكه و مش راضي يدخلني مع اني معايا الباص بس مفكر جهازي فاتح الحساب و منتظرني ادخل security key او اقبل من الهاتف ده بس الي ظهار لي لو جربت try other way بيقولي مش وثقين في جهازي ايه الحل مش ظاهر في البوابه';

check('reported case, verbatim', reported, 'passkey_lost', {
  problem: '2sv', passkey: 'yes', deviceReset: 'yes', untrusted: 'yes',
  passwordKnown: 'yes', thinksSignedIn: 'yes', factors: []
});

check('reported case, English',
  'My 2SV is a passkey on my phone, the phone was factory reset, I know my password, Google asks me for a security key or to approve on the phone, the network is not trusted, and Try another way shows nothing else',
  'passkey_lost', { passkey: 'yes', deviceReset: 'yes', factors: [] });

check('short version, Arabic',
  'التحقق الثانوي passkey والجهاز اتعمل له فورمات ومفيش طريقة تانية',
  'passkey_lost', { passkey: 'yes', deviceReset: 'yes', otherMethods: 'none' });

check('new phone instead of reset',
  'الـ passkey كان على موبايل قديم وانا جبت تليفون جديد ومفيش طريقة تانية',
  'passkey_lost', { deviceReset: 'yes' });

check('reset but backup codes in hand -> a way in exists',
  'الجهاز اتعمل له فورمات والـ passkey كان عليه، بس معايا رموز احتياطية',
  'factor_available', { deviceReset: 'yes', factors: ['backup'] });

check('reset but a laptop is still signed in',
  'الجهاز اتعمل له فورمات والـ passkey كان عليه، بس معايا لابتوب لسه داخل بالحساب',
  'factor_available', { session: 'yes' });

check('security key Google asks for is not a key you hold',
  'جوجل عايزاني اجيب security key ومش معايا واحد',
  'insufficient', { googleAsks: 'yes', factors: [] });

check('passkey held, device not reset -> a way in exists',
  'عندي passkey على التليفون بس مش فاكر الباسورد',
  'factor_available', { factors: ['passkey'] });

check('one-tap chip, Arabic', 'passkey على جهاز اتعمل له فورمات', 'passkey_lost', { passkey: 'yes', deviceReset: 'yes' });
check('one-tap chip, English', 'My passkey was on a reset phone', 'passkey_lost', { deviceReset: 'yes' });

check('the block message, as the user saw it',
  'تعذّر إتمام محاولات كثيرة — غير متاح نتيجة إخفاق العديد من المحاولات. يُرجى إعادة المحاولة مرة أخرى بعد بضع ساعات.',
  'too_many', { lastError: 'too_many' });
check('the block message, English',
  'Google says this option is unavailable because of too many failed attempts, try again in a few hours',
  'too_many', {});
check('the block message plus the passkey story -> the block wins',
  'الـ passkey راح مع فورمات الجهاز وجربت try another way ومفيش حاجة، ودلوقتي جوجل بتقول غير متاح نتيجة إخفاق العديد من المحاولات جرب بعد بضع ساعات',
  'too_many', { passkey: 'yes', deviceReset: 'yes' });

check('forgotten password only', 'نسيت الباسورد', 'password', { problem: 'password' });
check('forgotten password, phone gone', 'نسيت الباسورد ومش معايا الموبايل بتاع التحقق', 'lost_2sv', { problem: '2sv' });
check('deleted a few days ago', 'الحساب اتحذف من 3 ايام', 'deleted_recent', { problem: 'deleted' });
check('deleted with Arabic-Indic digits', 'الحساب اتحذف من ٣ أيام', 'deleted_recent', {});
check('deleted yesterday', 'الحساب اتحذف امبارح', 'deleted_recent', {});
check('deleted long ago', 'الحساب اتحذف من شهرين', 'deleted_old', {});
check('disabled', 'الحساب معطل ومش راضي يفتح', 'disabled_unknown', { status: 'disabled' });
check('hacked', 'حد هكر حسابي وغير الباسورد', 'hacked', { status: 'compromised' });
check('too many attempts message', 'جربت كتير وجوجل بتقول too many attempts جرب بعدين', 'too_many', {});
check('google could not verify', 'جوجل بتقول مش قادرة تتأكد إني أنا', 'not_verified', {});
check('work account', 'حساب الشغل مش راضي يفتح', 'workspace', { accountType: 'workspace' });
check('age disablement', 'الحساب معطل بسبب السن', 'age', { problem: 'age' });
check('no useful detail', 'اهلا', 'insufficient', {});
check('empty text', '', 'insufficient', {});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
