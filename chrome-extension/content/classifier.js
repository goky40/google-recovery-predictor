(function (root) {
  'use strict';
  const patterns = [
    { id: 'disabled', re: /(?:your\\s+)?google account (?:has been |was )?disabled|account disabled|تم تعطيل حساب(?:ك| Google)|حسابك معطّل|تم إيقاف حسابك/i, confidence: 'high' },
    { id: 'deleted_explicit', re: /google account (?:has been |was )deleted|this account was deleted|تم حذف حساب(?:ك| Google)|هذا الحساب محذوف/i, confidence: 'high' },
    { id: 'age_family', re: /family link|supervision|age requirements|minimum age|verify your age|متطلبات العمر|إثبات العمر|الحد الأدنى للعمر/i, confidence: 'medium' },
    { id: 'account_not_found', re: /couldn['’]?t find your google account|could not find your google account|no google account found|account (?:does not|doesn['’]t) exist|لم يتم العثور على حساب Google|تعذّر العثور على حساب Google|لا يوجد حساب Google/i, confidence: 'medium' },
    { id: 'security_hold', re: /security hold|try again later|try again in a few hours|temporarily unavailable|wait before you try again|انتظار أمني|حاول مرة أخرى لاحقًا|حاول مرة اخرى لاحقا|غير متاح مؤقتًا/i, confidence: 'medium' },
    { id: 'recovery_not_verified', re: /google couldn['’]?t verify|could not verify this account|couldn['’]?t verify it['’]?s you|can['’]?t verify it['’]?s you|لم نتمكن من التحقق من ملكية الحساب|تعذّر على Google التحقق|لم تتمكن Google من التحقق/i, confidence: 'high' },
    { id: 'two_step_challenge', re: /2[- ]step verification|two[- ]step verification|google prompt|enter a verification code|use your passkey|backup code|التحقق بخطوتين|مطالبة Google|أدخل رمز التحقق|مفتاح المرور|الرمز الاحتياطي/i, confidence: 'medium' },
    { id: 'password_challenge', re: /enter your password|welcome|verify it['’]?s you|sign in to continue|أدخل كلمة المرور|مرحبًا|تأكد من هويتك|سجّل الدخول للمتابعة/i, confidence: 'medium' },
    { id: 'suspicious_activity', re: /suspicious activity|unusual activity|secure your account|نشاط مريب|نشاط غير معتاد|أمّن حسابك|تأمين حسابك/i, confidence: 'medium' }
  ];
  const summaries = {
    disabled: 'Google displayed an explicit disabled-account message.',
    deleted_explicit: 'Google displayed an explicit account-deleted message.',
    age_family: 'The visible page refers to age eligibility or Family Link supervision.',
    account_not_found: 'Google did not find an account for the identifier entered. This does not prove deletion.',
    security_hold: 'The visible page indicates a wait, temporary restriction or security hold.',
    recovery_not_verified: 'Google displayed a message that it could not verify the account or the user.',
    two_step_challenge: 'Google displayed a two-step verification or passkey challenge.',
    password_challenge: 'Google displayed a password or sign-in challenge. This is not proof of successful access.',
    suspicious_activity: 'Google displayed an unusual-activity or account-security warning.',
    no_message: 'No readable status message was found.',
    unclassified: 'The visible response did not match a supported status pattern.'
  };
  function redact(text) {
    return String(text || '')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, '[email hidden]')
      .replace(/\\b(?:\\+?\\d[\\d\\s().-]{7,}\\d)\\b/g, '[number hidden]')
      .replace(/\\b\\d{6,}\\b/g, '[number hidden]')
      .replace(/[\\t\\u00a0]+/g, ' ')
      .replace(/\\n{3,}/g, '\\n\\n')
      .trim()
      .slice(0, 1400);
  }
  function classify(text) {
    const safeText = redact(text);
    if (!safeText) return { category: 'no_message', confidence: 'low', summary: summaries.no_message };
    for (const item of patterns) {
      if (item.re.test(safeText)) return { category: item.id, confidence: item.confidence, summary: summaries[item.id] };
    }
    return { category: 'unclassified', confidence: 'low', summary: summaries.unclassified };
  }
  root.GRA_GOOGLE_CLASSIFIER = { classify, redact };
})(globalThis);