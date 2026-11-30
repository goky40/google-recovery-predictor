(function () {
  'use strict';
  function runGoogleRecoveryCapture() {
    const allowedHosts = ['accounts.google.com', 'myaccount.google.com'];
    if (!allowedHosts.includes(location.hostname)) {
      alert('Open a Google sign-in, recovery, or account page before running this bookmark.');
      return;
    }
    const visible = (element) => {
      if (!element || !element.isConnected) return false;
      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
    };
    const cleanText = (value) => String(value || '')
      .replace(/\b(?:\+?\d[\d\s().-]{7,}\d)\b/g, '[number hidden]')
      .replace(/\b\d{6,}\b/g, '[number hidden]')
      .replace(/[\t\u00a0]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    const rawText = visible(document.body) ? (document.body.innerText || '') : '';
    const visibleText = cleanText(rawText).slice(0, 4200);
    const headings = Array.from(document.querySelectorAll('h1,h2,h3,[role="alert"],[role="status"],[aria-live="assertive"],[aria-live="polite"]'))
      .filter(visible)
      .map((element) => cleanText(element.innerText || element.textContent))
      .filter(Boolean)
      .filter((value, index, list) => list.indexOf(value) === index)
      .slice(0, 18);
    const visibleIdentifiers = Array.from(new Set((rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []))).slice(0, 8);
    const accountIdentifier = (prompt('Enter the Google account email or username being checked:', visibleIdentifiers[0] || '') || '').trim().slice(0, 180);
    const rules = [
      { id: 'disabled', status: 'disabled', confidence: 'high', re: /(?:your\s+)?google account (?:has been |was )?disabled|account disabled|تم تعطيل حساب(?:ك| Google)|حسابك معطّل|تم إيقاف حسابك/i },
      { id: 'deleted_explicit', status: 'deleted', confidence: 'high', re: /google account (?:has been |was )deleted|this account was deleted|تم حذف حساب(?:ك| Google)|هذا الحساب محذوف/i },
      { id: 'age_family', status: 'age_or_family_review', confidence: 'medium', re: /family link|supervision|age requirements|minimum age|verify your age|متطلبات العمر|إثبات العمر|الحد الأدنى للعمر/i },
      { id: 'account_not_found', status: 'not_found_message', confidence: 'medium', re: /couldn['’]?t find your google account|could not find your google account|no google account found|account (?:does not|doesn['’]t) exist|لم يتم العثور على حساب Google|تعذّر العثور على حساب Google|لا يوجد حساب Google/i },
      { id: 'security_hold', status: 'waiting_or_temporary_restriction', confidence: 'medium', re: /security hold|try again later|try again in a few hours|temporarily unavailable|wait before you try again|انتظار أمني|حاول مرة أخرى لاحقًا|حاول مرة اخرى لاحقا|غير متاح مؤقتًا/i },
      { id: 'recovery_not_verified', status: 'recovery_not_verified', confidence: 'high', re: /google couldn['’]?t verify|could not verify this account|couldn['’]?t verify it['’]?s you|can['’]?t verify it['’]?s you|لم نتمكن من التحقق من ملكية الحساب|تعذّر على Google التحقق|لم تتمكن Google من التحقق/i },
      { id: 'two_step_challenge', status: 'second_step_challenge', confidence: 'medium', re: /2[- ]step verification|two[- ]step verification|google prompt|enter a verification code|use your passkey|backup code|التحقق بخطوتين|مطالبة Google|أدخل رمز التحقق|مفتاح المرور|الرمز الاحتياطي/i },
      { id: 'password_challenge', status: 'password_or_signin_challenge', confidence: 'medium', re: /enter your password|welcome|verify it['’]?s you|sign in to continue|أدخل كلمة المرور|مرحبًا|تأكد من هويتك|سجّل الدخول للمتابعة/i },
      { id: 'suspicious_activity', status: 'security_warning', confidence: 'medium', re: /suspicious activity|unusual activity|secure your account|نشاط مريب|نشاط غير معتاد|أمّن حسابك|تأمين حسابك/i }
    ];
    rules.push({
      id: 'signed_in_account_view',
      status: 'signed_in_account_session',
      confidence: 'high',
      host: 'myaccount.google.com',
      re: /personal info|security|data & privacy|people & sharing|payments & subscriptions|المعلومات الشخصية|الأمان|البيانات والخصوصية|الأشخاص والمشاركة/i
    });
    const matched = rules.filter((rule) => (!rule.host || rule.host === location.hostname) && rule.re.test(visibleText)).map((rule) => ({
      category: rule.id,
      accountStatus: rule.status,
      confidence: rule.confidence,
      evidence: (visibleText.match(rule.re) || [''])[0].slice(0, 220)
    }));
    const primary = matched[0] || {
      category: 'unclassified',
      accountStatus: 'unknown',
      confidence: 'low',
      evidence: ''
    };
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
      signed_in_account_view: 'Google Account settings content is visible in this tab, indicating an accessible signed-in session.',
      unclassified: 'The visible response did not match a supported status pattern.'
    };
    const report = {
      schema: 'gra-bookmarklet-capture-v1',
      capturedAt: new Date().toISOString(),
      sourceHost: location.hostname,
      sourcePath: location.pathname,
      pageTitle: cleanText(document.title).slice(0, 180),
      pageLanguage: document.documentElement.lang || 'unknown',
      accountIdentifier,
      visibleIdentifiers,
      visibleHeadings: headings,
      visibleMessage: visibleText,
      signals: matched,
      classification: {
        category: primary.category,
        accountStatus: primary.accountStatus,
        confidence: primary.confidence,
        summary: summaries[primary.category] || summaries.unclassified,
        evidence: primary.evidence
      },
      limitations: [
        'Only visible page text and headings were inspected.',
        'No input values, passwords, one-time codes, backup codes, cookies, or network traffic were read.',
        'A message classification is not independent proof of account ownership or hidden account state.'
      ]
    };
    let bytes = new TextEncoder().encode(JSON.stringify(report));
    let binary = '';
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    const token = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    const destination = 'https://goky40.github.io/google-recovery-predictor/#gra-capture=' + token;
    const opened = window.open(destination, '_blank');
    if (!opened && confirm('The new tab was blocked. Open the Predictor in this tab instead?')) location.assign(destination);
  }
  window.GRA_BOOKMARKLET_CODE = 'javascript:(' + runGoogleRecoveryCapture.toString().replace(/\n\s*/g, '') + ')()';
})();