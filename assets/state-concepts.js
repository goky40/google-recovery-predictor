/* What each state means, and the words that point at it.
   The matcher reads the whole text and scores every state against these;
   a phrase list is evidence, not a gate, so a screen nobody added by hand
   still lands on the state that matches its meaning. */
window.GRA_CONCEPTS = (function () {
  /* t: terms in either language (normalised before use), w: how strongly the
     word points at the concept, h: this term is a headline when read whole. */
  var CONCEPTS = {
    block: { t: [
      { p: 'تعذر اتمام محاولات كثيرة', h: 1 }, { p: 'محاولات كثيرة غير ناجحة', h: 1 },
      { p: 'اخفاق العديد من المحاولات' }, { p: 'محاولات كثيرة' }, { p: 'بضع ساعات' },
      { p: 'too many failed attempts', h: 1 }, { p: 'too many attempts', h: 1 },
      { p: 'try again in a few hours' }, { p: 'غير متاح نتيجة اخفاق' } ] },
    notverified: { t: [
      { p: 'تعذر التحقق من أن هذا الحساب ملك لك', h: 1 }, { p: 'لم نتمكن من التحقق', h: 1 },
      { p: 'تعذر التحقق' }, { p: 'الحساب ملك لك' }, { p: 'مش قادرة تتأكد' }, { p: 'مش قادر يتأكد' },
      { p: 'couldn t verify this account belongs to you', h: 1 }, { p: 'could not verify' },
      { p: 'couldn t verify it s you' }, { p: 'verify it s you' } ] },
    hold: { t: [
      { p: 'تأخير أمني', h: 1 }, { p: 'طلبك قيد المراجعة' }, { p: 'قيد المراجعة الأمنية' },
      { p: 'مراجعة أمنية' }, { p: 'security hold', h: 1 }, { p: 'recovery request is delayed' },
      { p: 'reviewing your request' } ] },
    recchanged: { t: [
      { p: 'غيرت معلومات الاسترداد', h: 1 }, { p: 'غيرت رقم الاسترداد' }, { p: 'تغيير معلومات الاسترداد' },
      { p: 'recently changed your recovery', h: 1 }, { p: 'changed your recovery email' },
      { p: 'انتظر 7 أيام' }, { p: 'wait 7 days' } ] },
    notfound: { t: [
      { p: 'تعذر العثور على حسابك', h: 1 }, { p: 'لم نتمكن من العثور على حسابك' },
      { p: 'العثور على حسابك' }, { p: 'الحساب غير موجود' }, { p: 'مش لاقي الحساب' }, { p: 'الحساب مش موجود' },
      { p: 'couldn t find your google account', h: 1 }, { p: 'could not find your account' },
      { p: 'account not found' } ] },
    password: { t: [
      { p: 'نسيت كلمة المرور' }, { p: 'أدخل كلمة المرور' }, { p: 'كلمة المرور الخاصة بك' },
      { p: 'نسيت الباسورد' }, { p: 'الباسورد' }, { p: 'forgot password' }, { p: 'enter your password' },
      { p: 'password' } ] },
    twostep: { t: [
      { p: 'التحقق بخطوتين', h: 1 }, { p: 'تحقق بخطوتين' }, { p: 'خطوة تحقق تانية' },
      { p: '2 step verification', h: 1 }, { p: 'second step' }, { p: 'two step verification' } ] },
    chooser: { t: [
      { p: 'اختر طريقة تسجيل الدخول', h: 1 }, { p: 'choose how you want to sign in', h: 1 },
      { p: 'طريقة تسجيل الدخول' }, { p: 'choose how to sign in' }, { p: 'sign in another way' } ] },
    prompt: { t: [
      { p: 'اضغط نعم على هاتفك', h: 1 }, { p: 'اضغط على نعم على هاتفك أو جهازك اللوحي' },
      { p: 'tap yes on your phone', h: 1 }, { p: 'google prompt' }, { p: 'اضغط نعم' } ] },
    unreachable: { t: [
      { p: 'تعذر الوصول إلى جهازك', h: 1 }, { p: 'لا يمكن الوصول إلى جهازك' }, { p: 'تعذر الوصول إلى هاتفك' },
      { p: 'device can t be reached', h: 1 }, { p: 'can t reach your device' }, { p: 'cannot reach your device' } ] },
    securitykey: { t: [
      { p: 'مفتاح الأمان' }, { p: 'مفتاح أمان' }, { p: 'security key' }, { p: 'security keys' },
      { p: 'register a new security key' } ] },
    nokey: { t: [
      { p: 'no security keys registered', h: 1 }, { p: 'you appear to have no security keys', h: 1 },
      { p: 'مفيش مفتاح أمان' }, { p: 'لا توجد مفاتيح أمان' }, { p: 'مفاتيح أمان مسجلة' },
      { p: 'لم تسجل اي مفتاح' } ] },
    passkey: { t: [
      { p: 'passkey', h: 1 }, { p: 'مفتاح المرور' }, { p: 'باس كي' }, { p: 'باسكي' } ] },
    backupcode: { t: [
      { p: 'رموز احتياطية' }, { p: 'أكواد احتياطية' }, { p: 'كود احتياطي' }, { p: 'backup code' }, { p: 'backup codes' } ] },
    recoverycontact: { t: [
      { p: 'جهة اتصال الاسترداد' }, { p: 'جهة اتصال' }, { p: 'recovery contact' }, { p: 'اطلب كود من' } ] },
    disabled: { t: [
      { p: 'تم تعطيل حسابك', h: 1 }, { p: 'حسابك معطل' }, { p: 'تم إيقاف حسابك' }, { p: 'الحساب معطل' },
      { p: 'your account has been disabled', h: 1 }, { p: 'your account is disabled' }, { p: 'account disabled' } ] },
    deleted: { t: [
      { p: 'تم حذف حسابك', h: 1 }, { p: 'هذا الحساب تم حذفه' }, { p: 'حذفت حسابك مؤخرا' }, { p: 'تم حذف الحساب' },
      { p: 'your account was deleted', h: 1 }, { p: 'this account was deleted' }, { p: 'account deleted' } ] },
    changedinfo: { t: [
      { p: 'تم تغيير معلومات حسابك', h: 1 }, { p: 'تغيرت معلومات حسابك' }, { p: 'someone has your password' },
      { p: 'your account information was changed', h: 1 }, { p: 'unusual activity' }, { p: 'نشاط غير معتاد' },
      { p: 'اتخترق' }, { p: 'هكر' }, { p: 'hacked' },
      { p: 'سجلنا خروجك' }, { p: 'من كل الاجهزه' }, { p: 'شخص تاني' }, { p: 'حد تاني دخ' },
      { p: 'نشاط غريب' }, { p: 'signed out of all' }, { p: 'someone else signed in' },
      { p: 'تغيير كلمه السر' }, { p: 'غير كلمه السر' } ] },
    age: { t: [
      { p: 'تأكيد عمرك', h: 1 }, { p: 'confirm your age' }, { p: 'متطلبات العمر' }, { p: 'age requirements' },
      { p: 'تاريخ الميلاد' }, { p: 'السن' } ] },
    workspace: { t: [
      { p: 'حساب العمل أو المدرسة', h: 1 }, { p: 'work or school account', h: 1 },
      { p: 'اتصل بالمسؤول' }, { p: 'contact your administrator' }, { p: 'حساب الشركة' } ] },
    policy: { t: [
      { p: 'انتهاك سياسات' }, { p: 'بسبب انتهاك' }, { p: 'سياسة الاستخدام' }, { p: 'violation of our policies' },
      { p: 'policy violation' }, { p: 'terms of service' } ] },
    signinstart: { t: [
      { p: 'البريد الإلكتروني أو الهاتف', h: 1 }, { p: 'email or phone', h: 1 },
      { p: 'استخدام حسابك في google' }, { p: 'use your google account' } ] },
    nomethod: { t: [
      { p: 'مفيش ولا واحدة', h: 1 }, { p: 'مفيش ولا واحد' }, { p: 'ولا واحد منهم' }, { p: 'كلهم مش شغالين' },
      { p: 'none of them', h: 1 }, { p: 'none of these' }, { p: 'none of the three' } ] },
    signedin: { t: [
      { p: 'لسه داخل' }, { p: 'جهاز لسه داخل' }, { p: 'signed in on another device' }, { p: 'still signed in' } ] },
    recovery: { t: [
      { p: 'استرداد الحساب' }, { p: 'استرداد حساب جوجل' }, { p: 'account recovery' }, { p: 'recover your account' } ] }
  };


  /* What each state means, which concepts point at it, and the one question
     that would settle it when two states are too close to call. */
  var STATES = {
    too_many: { screen: 'too_many', c: { block: 1, chooser: 0.2, notverified: 0.1 },
      means: { ar: 'جوجل قافلة المحاولة مؤقتًا بعد محاولات كتير', en: 'Google has paused the attempt after too many tries' },
      ask: { ar: 'الشاشة بتقول «جرّب بعد بضع ساعات»؟', en: 'Does the screen say try again in a few hours?' } },
    not_verified: { screen: 'not_verified', c: { notverified: 1, block: 0.15 },
      means: { ar: 'جوجل مش عارفة تتأكد إن الحساب بتاعك', en: 'Google could not verify the account is yours' },
      ask: { ar: 'الرسالة بتقول «مش قادرة تتأكد»؟', en: 'Does the message say it could not verify it is you?' } },
    hold: { screen: 'hold', c: { hold: 1, recchanged: 0.2 },
      means: { ar: 'الطلب قيد المراجعة الأمنية', en: 'The request is under a security review' },
      ask: { ar: 'فيه كلمة «تأخير أمني» أو «قيد المراجعة»؟', en: 'Does it say security hold or under review?' } },
    wait_7d: { screen: 'wait_7d', c: { recchanged: 1, hold: 0.2 },
      means: { ar: 'معلومات الاسترداد اتغيرت قريب', en: 'The recovery info changed recently' },
      ask: { ar: 'غيّرت رقم أو إيميل الاسترداد قريب؟', en: 'Did you change the recovery phone or email recently?' } },
    account_not_found: { screen: 'account_not_found', c: { notfound: 1, signinstart: 0.2 },
      means: { ar: 'جوجل مش لاقية الحساب', en: 'Google cannot find the account' },
      ask: { ar: 'الرسالة بتقول «تعذر العثور على حسابك»؟', en: 'Does it say it could not find your account?' } },
    password: { screen: 'forgot_password', c: { password: 1, signinstart: 0.3 },
      means: { ar: 'اللي واقفك كلمة السر', en: 'The password is what is blocking you' },
      ask: { ar: 'جوجل بتطلب منك كلمة السر؟', en: 'Is Google asking for your password?' } },
    lost_2sv: { screen: 'second_step', c: { twostep: 1, password: 0.2 },
      means: { ar: 'الخطوة التانية هي اللي واقفة', en: 'The second step is what is blocking' },
      ask: { ar: 'بعد كلمة السر ظهرت خطوة تحقق تانية؟', en: 'Did a second step appear after the password?' } },
    sign_in_chooser: { screen: 'sign_in_chooser', c: { chooser: 1, twostep: 0.3, prompt: 0.2, securitykey: 0.15, backupcode: 0.1 },
      means: { ar: 'جوجل بتسألك تختار طريقة تدخل بيها', en: 'Google is asking which method you want to use' },
      ask: { ar: 'الشاشة عنوانها «اختر طريقة تسجيل الدخول»؟', en: 'Is the title “Choose how you want to sign in”?' } },
    prompt_unreachable: { screen: 'prompt_unreachable', c: { unreachable: 1, prompt: 0.4, chooser: 0.25 },
      means: { ar: 'الجهاز مش موصول، فالإشعار مش واصل', en: 'The device cannot be reached, so the prompt is not arriving' },
      ask: { ar: 'مكتوب «تعذر الوصول إلى جهازك»؟', en: 'Does it say the device cannot be reached?' } },
    no_security_key: { screen: 'no_security_key', c: { nokey: 1, securitykey: 0.5, twostep: 0.2 },
      means: { ar: 'الحساب بيطلب مفتاح أمان ومفيش ولا مفتاح مسجّل', en: 'The account wants a security key and none is registered' },
      ask: { ar: 'مكتوب «مفيش مفاتيح أمان مسجّلة»؟', en: 'Does it say no security keys are registered?' } },
    passkey_lost: { screen: 'passkey_missing', c: { passkey: 1, twostep: 0.3 },
      means: { ar: 'الـ passkey راح مع الجهاز', en: 'The passkey went with the device' },
      ask: { ar: 'المشكلة في الـ passkey نفسه؟', en: 'Is the problem the passkey itself?' } },
    disabled_unknown: { screen: 'disabled', c: { disabled: 1 },
      means: { ar: 'الحساب متعطّل', en: 'The account is disabled' },
      ask: { ar: 'مكتوب «تم تعطيل حسابك»؟', en: 'Does it say your account has been disabled?' } },
    disabled_policy: { screen: 'disabled', c: { disabled: 1, policy: 0.8 },
      means: { ar: 'الحساب متعطّل بسبب السياسات', en: 'The account is disabled over policy' },
      ask: { ar: 'مكتوب إن السبب انتهاك سياسات؟', en: 'Does it say the reason is a policy violation?' } },
    deleted_recent: { screen: 'deleted', c: { deleted: 1 },
      means: { ar: 'الحساب اتحذف', en: 'The account was deleted' },
      ask: { ar: 'مكتوب «تم حذف حسابك»؟', en: 'Does it say your account was deleted?' } },
    hacked: { screen: 'changed', c: { changedinfo: 1, password: 0.15 },
      means: { ar: 'حد تاني متحكم في الحساب', en: 'Someone else controls the account' },
      ask: { ar: 'معلومات الحساب اتغيرت من غيرك؟', en: 'Did the account info change without you?' } },
    age: { screen: 'age', c: { age: 1 },
      means: { ar: 'جوجل عايزة تتأكد من السن', en: 'Google wants your age confirmed' },
      ask: { ar: 'الشاشة بتتكلم عن السن أو تاريخ الميلاد؟', en: 'Is the screen about age or birthdate?' } },
    workspace: { screen: 'workspace', c: { workspace: 1 },
      means: { ar: 'ده حساب شغل أو مدرسة، والأدمن هو اللي يتحكم', en: 'This is a work or school account, controlled by its admin' },
      ask: { ar: 'الحساب تابع لشركة أو مدرسة؟', en: 'Is the account a work or school one?' } },
    sign_in_start: { screen: '', c: { signinstart: 1, password: 0.2 },
      means: { ar: 'دي شاشة تسجيل الدخول العادية', en: 'This is the ordinary sign-in screen' },
      ask: { ar: 'دي شاشة الإيميل وكلمة السر العادية؟', en: 'Is this the ordinary email and password screen?' } },
    no_method: { screen: 'no_method', c: { nomethod: 1, chooser: 0.45, unreachable: 0.2 },
      means: { ar: 'مفيش ولا وسيلة تحقق متاحة', en: 'No verification method is available' },
      ask: { ar: 'مفيش ولا طريقة من التلاتة شغالة معاك؟', en: 'Is none of the three methods usable?' } },
    factor_available: { screen: 'sign_in_chooser', c: { signedin: 1, backupcode: 0.3, recoverycontact: 0.3 },
      means: { ar: 'فيه وسيلة لسه معاك', en: 'You still have a way in' },
      ask: { ar: 'فيه جهاز لسه داخل بالحساب؟', en: 'Is a device still signed in?' } }
  };

  /* When two states from different families score alike, the question has to
     separate them, so it is written per pair instead of borrowed from one side.
     Keys are the two state ids, alphabetically, joined by "|". */
  var ASK_PAIRS = {
    'password|passkey_lost': {
      ar: 'اللي واقفك إنك نسيت كلمة السر، ولا إن الـ passkey كان على جهاز اتعمله فورمات؟',
      en: 'Is it the password you cannot remember, or was the passkey on a device that was reset?' },
    'lost_2sv|passkey_lost': {
      ar: 'الـ passkey نفسه راح مع الجهاز، ولا المشكلة إن كل وسايل التحقق التانية مش شغالة؟',
      en: 'Did the passkey itself go with the device, or is every other verification method failing?' },
    'hold|wait_7d': {
      ar: 'الشاشة بتقول الطلب تحت المراجعة، ولا بتقول استنى ٧ أيام وجرّب تاني؟',
      en: 'Does it say the request is under review, or that you should wait 7 days and try again?' },
    'hacked|not_verified': {
      ar: 'جوجل رافضة تتأكد إنه إنت، ولا حد تاني دخل الحساب وغيّر حاجة؟',
      en: 'Is Google failing to confirm it is you, or did someone else get in and change something?' },
    'deleted_old|deleted_recent': {
      ar: 'الحساب اتحذف من كام يوم، ولا من شهر وأكتر؟',
      en: 'Was the account deleted a few days ago, or a month or more ago?' },
    'no_method|no_security_key': {
      ar: 'الشاشة بتقول مفيش أي وسيلة تحقق، ولا بتقول مفيش مفتاح أمان مسجّل؟',
      en: 'Does it say there is no verification method at all, or that no security key is registered?' },
    'lost_2sv|prompt_unreachable': {
      ar: 'الإشعار بيوصل على التليفون ومش بتعرف تدوس، ولا مش بيوصل خالص؟',
      en: 'Does the prompt reach the phone without you being able to tap it, or does it never arrive?' },
    'prompt_unreachable|sign_in_chooser': {
      ar: 'قايمة طرق الدخول ظاهرة قدامك، ولا في إشعار مستني على الهاتف؟',
      en: 'Is the list of sign-in methods in front of you, or is a prompt waiting on the phone?' },
    'disabled_policy|disabled_unknown': {
      ar: 'الشاشة بتقول السبب انتهاك سياسات، ولا بتقول الحساب متعطّل من غير سبب واضح؟',
      en: 'Does it name a policy violation, or just say the account is disabled?' },
    'account_not_found|sign_in_start': {
      ar: 'جوجل بتقول الحساب مش موجود، ولا لسه واقفة على شاشة الإيميل وكلمة السر؟',
      en: 'Does it say the account does not exist, or are you still on the email and password screen?' },
    'hold|too_many': {
      ar: 'مكتوب محاولات كتير، ولا الطلب تحت المراجعة الأمنية؟',
      en: 'Does it say too many attempts, or that the request is under a security review?' },
    'policy|workspace': {
      ar: 'جوجل بتقول اتكلم مع مسؤول الشغل، ولا بتقول في انتهاك للسياسات؟',
      en: 'Does it tell you to contact your administrator, or name a policy violation?' },
    'age|policy': {
      ar: 'الشاشة بتطلب تأكيد السن، ولا بتقول في انتهاك للسياسات؟',
      en: 'Is it asking to confirm your age, or naming a policy violation?' }
  };

  return { concepts: CONCEPTS, states: STATES, askPairs: ASK_PAIRS };
})();
