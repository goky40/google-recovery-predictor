/* What is really happening in each state, and the full route out of it.
   Every step is taken from Google's own help pages or from a screen we verified;
   each state lists its sources. Where Google is silent, the step says so. */
(function () {
  var G = {
    sign_in_start: {
      src: ["https://support.google.com/accounts/answer/7682439", "https://support.google.com/accounts/answer/7299973"],
      why: {"ar": "دي أول شاشة في الدخول: جوجل بتسأل عن الإيميل أو رقم الهاتف. مفيش رسالة خطأ لسه، ومفيش حاجة بايظة.", "en": "This is the first sign-in screen: Google is asking for the email or phone. No error yet, nothing broken."},
      steps: [
        { d: "both", t: {"ar": "اكتب الإيميل أو رقم الهاتف اللي على الحساب، واضغط «التالي».", "en": "Type the email or phone on the account and tap Next."}, fail: {"ar": "لو جوجل قالت إنها مش لاقية الحساب، جرّب الإيميل التاني أو رقم الهاتف؛ الحالة بتبقى «جوجل مش لاقية الحساب».", "en": "If Google says it cannot find the account, try the other address or the phone number; that is the account-not-found state."} },
        { d: "both", t: {"ar": "اكتب كلمة السر بالحرف، وخد بالك من الكابيتال والرموز.", "en": "Type the password exactly, minding capitals and symbols."}, fail: {"ar": "لو رفضتها، اضغط «نسيت كلمة السر» وابدأ الاسترداد بدل ما تكرر المحاولة.", "en": "If it is rejected, choose \"Forgot password\" and start recovery instead of retrying."} },
        { d: "both", t: {"ar": "لو ظهرت خطوة تحقق تانية، كمّلها بالوسيلة اللي معاك.", "en": "If a second step appears, complete it with the method you have."}, fail: {"ar": "لو مفيش وسيلة شغالة، صوّر الشاشة وارجع للأداة.", "en": "If no method works, photograph the screen and come back to the tool."} },
      ],
      avoid: [{"ar": "ما تحاولش تدخل من جهاز أو شبكة غريبة — جوجل بتشك فيهم.", "en": "Do not try from an unfamiliar device or network; Google treats them as suspicious."}, {"ar": "جوجل ما بتطلبش كلمة السر ولا الأكواد في إيميل أو مكالمة.", "en": "Google never asks for your password or codes by email or phone."}],
      success: {"ar": "بتوصل للحساب أو لصندوق الوارد.", "en": "You reach the account or the inbox."}
    },
    password: {
      src: ["https://support.google.com/accounts/answer/7682439", "https://support.google.com/accounts/answer/7299973"],
      why: {"ar": "الحساب شغال ومش متعطّل؛ اللي واقفك إنك مش فاكر كلمة السر، فجوجل بتفتح استرداد بدل ما تقفل الحساب.", "en": "The account is active and not disabled; you just do not remember the password, so Google opens recovery instead of locking you out."},
      steps: [
        { d: "both", t: {"ar": "افتح accounts.google.com/signin/recovery من نفس الجهاز والشبكة اللي بتدخل منهم عادة.", "en": "Open accounts.google.com/signin/recovery from the device and network you normally use."}, fail: {"ar": "لو رجعت رسالة «مش قادرة تتأكد»، كمّل للخطوة اللي بعدها.", "en": "If it says it could not verify you, go on to the next step."} },
        { d: "both", t: {"ar": "جاوب على أكبر عدد من الأسئلة، ولو مش متأكد خمّن بدل ما تسيب.", "en": "Answer as many questions as you can; guess rather than skip."}, fail: {"ar": "الغلط مش بيقفل العملية ومفيش حد لعدد المحاولات، فجرّب تاني.", "en": "A wrong answer does not end the process and there is no attempt limit, so try again."} },
        { d: "both", t: {"ar": "لما تتطلب، اكتب كلمة سر جديدة مش مستخدمة قبل كده على الحساب.", "en": "When asked, set a new password you have never used on this account."}, fail: {"ar": "لو لسه بتترفض، وانت كنت غيّرت معلومات الاسترداد، استنى لحد ٧ أيام وجرب تاني.", "en": "If it keeps failing after you changed recovery info, wait up to 7 days and retry."} },
      ],
      avoid: [{"ar": "ما تدفعش لحد بيقول إنه «يسترد» الحساب — جوجل بتقول إنها ما بتشتغلش مع أي خدمة زي دي.", "en": "Do not pay anyone claiming to recover the account; Google says it works with no such service."}, {"ar": "ما تجربش من جهاز جديد تمامًا — بيقلل فرصك.", "en": "Do not try from a brand-new device; it lowers your chances."}],
      success: {"ar": "بتدخل الحساب بكلمة السر الجديدة.", "en": "You get in with the new password."}
    },
    not_verified: {
      src: ["https://support.google.com/accounts/answer/7299973", "https://support.google.com/accounts/answer/7682439"],
      why: {"ar": "جوجل سألت أسئلة ومش متأكدة إن الحساب بتاعك. ده مش رفض نهائي — جوجل بتقول تقدر تجرب تاني.", "en": "Google asked questions and is not convinced the account is yours. This is not a final refusal; Google says you can try again."},
      steps: [
        { d: "both", t: {"ar": "ارجع لصفحة الاسترداد وجاوب تاني، بأسئلة أكتر ومن غير تخطي.", "en": "Go back to the recovery page and answer again, covering more questions and skipping none."}, fail: {"ar": "لو نفس الرسالة، غيّر الجهاز لجهاز بتدخل منه عادة.", "en": "If you get the same message, switch to a device you normally sign in from."} },
        { d: "both", t: {"ar": "استخدم نفس المتصفح اللي بتستخدمه عادة وفي نفس المكان (بيت أو شغل).", "en": "Use the browser you normally use, in the place you normally sign in."}, fail: {"ar": "لو لسه، استنى وجرب في وقت تاني — مفيش حد للمحاولات.", "en": "If it still fails, wait and try later; there is no attempt limit."} },
        { d: "both", t: {"ar": "لو عندك إيميل بديل مربوط بالحساب، اكتبه لما يتطلب.", "en": "If a connected email is asked for, enter one that is linked to the account."}, fail: {"ar": "لو الكود مش واصل، بص في الـ spam على رسالة «Your Google support inquiry».", "en": "If the code does not arrive, check spam for \"Your Google support inquiry\"."} },
      ],
      avoid: [{"ar": "ما تكررش المحاولة بسرعة من نفس الجهاز — بتبان محاولات آلية.", "en": "Do not retry in quick succession from the same device; it looks automated."}, {"ar": "ما تستخدمش VPN بيغيّر بلدك وقت الاسترداد.", "en": "Do not use a VPN that changes your country during recovery."}],
      success: {"ar": "بتوصل لخطوة كلمة سر جديدة.", "en": "You reach the new-password step."}
    },
    too_many: {
      src: ["https://support.google.com/accounts/answer/7299973", "https://support.google.com/accounts/answer/7682439"],
      why: {"ar": "جوجل قافلة المحاولات مؤقتًا بعد محاولات دخول كتير. ده تأخير مش حظر دائم، والشاشة نفسها بتقول جرّب بعد بضع ساعات.", "en": "Google has paused attempts after too many sign-ins. It is a delay, not a permanent block; the screen itself says to try again in a few hours."},
      steps: [
        { d: "both", t: {"ar": "استنى كام ساعة زي ما الشاشة بتقول، وبعدين جرّب مرة واحدة بس.", "en": "Wait the few hours the screen names, then try once."}, fail: {"ar": "لو لسه مقفول بعد يوم، جرّب من جهاز وشبكة معتادين.", "en": "If it is still blocked after a day, try from a familiar device and network."} },
        { d: "both", t: {"ar": "لو معاك جهاز لسه داخل عليه الحساب، غيّر كلمة السر منه.", "en": "If a device is still signed in, change the password from it."}, fail: {"ar": "لو مفيش جهاز داخل، ابدأ استرداد الحساب.", "en": "With no signed-in device, start account recovery."} },
      ],
      avoid: [{"ar": "ما تعملش محاولات ورا بعض — ده بيطوّل التأخير.", "en": "Do not fire attempts back to back; it extends the delay."}, {"ar": "جوجل ما بتقولش مدة محددة للتأخير، فأي رقم بتشوفه تقدير.", "en": "Google does not state an exact delay, so any number is an estimate."}],
      success: {"ar": "شاشة الدخول بترجع تسأل عادي بدل رسالة المحاولات.", "en": "The sign-in screen asks normally again instead of showing the block."}
    },
    hold: {
      src: ["https://support.google.com/accounts/answer/9412469", "https://support.google.com/accounts/answer/7682439"],
      why: {"ar": "جوجل بتقول طلب الاسترداد تحت مراجعة أمنية: في تأخير بين ما تطلب وبين ما تتم المراجعة، وده لحماية الحساب.", "en": "Google says the recovery request is under a security review: there is a delay between the request and its processing, and that protects the account."},
      steps: [
        { d: "both", t: {"ar": "ما تعملش طلب جديد دلوقتي — الطلب اللي موجود شغال.", "en": "Do not file a new request now; the existing one is running."}, fail: {"ar": "لو عدّى وقت طويل من غير رد، جرّب من جهاز لسه داخل عليه.", "en": "If days pass with no answer, retry from a device still signed in."} },
        { d: "both", t: {"ar": "لو معاك جهاز لسه داخل على الحساب، ابدأ الاسترداد منه — جوجل بتقول ده أسرع.", "en": "If a device is still signed in, start recovery from it; Google says that is faster."}, fail: {"ar": "لو مفيش، استنى؛ المدة بتختلف من ساعات لأيام.", "en": "If not, wait; the delay ranges from hours to days."} },
        { d: "both", t: {"ar": "راجع إيميل الاسترداد — جوجل بتبعت إشعار إن في طلب استرداد، ولو مش إنت تقدر ترفضه.", "en": "Check the recovery email: Google notifies you of a recovery request so you can deny it."}, fail: {"ar": "لو الإشعار مش موجود، شوف الـ spam.", "en": "If the notice is missing, check spam."} },
      ],
      avoid: [{"ar": "ما تعملش طلبات متكررة — بتبطّأ المراجعة.", "en": "Do not file repeated requests; they slow the review."}, {"ar": "ما تحاولش تفتح الحساب من جهاز غريب وقت المراجعة.", "en": "Do not try to open the account from an unfamiliar device during the review."}],
      success: {"ar": "بتوصلك رسالة إن المراجعة خلصت والحساب رجع.", "en": "You get word that the review finished and the account is back."}
    },
    wait_7d: {
      src: ["https://support.google.com/accounts/answer/7682439", "https://support.google.com/accounts/answer/6294825"],
      why: {"ar": "معلومات الاسترداد اتغيرت قريب، وجوجل بتستنى لحد ٧ أيام قبل ما التغيير يبقى فعّال في الاسترداد — حماية لو حد غيرها من غير علمك.", "en": "Recovery info changed recently, and Google waits up to 7 days before the change counts for recovery, in case someone else made it."},
      steps: [
        { d: "both", t: {"ar": "استنى لحد ٧ أيام من وقت التغيير، وبعدين جرّب الاسترداد تاني.", "en": "Wait up to 7 days from the change, then try recovery again."}, fail: {"ar": "لو لسه، اتأكد إن التغيير اتحفظ فعلاً من myaccount.google.com/security.", "en": "If it still fails, confirm the change saved at myaccount.google.com/security."} },
        { d: "both", t: {"ar": "خلال الأسبوع، استخدم جهاز وشبكة معتادين، وكمّل أي وسيلة تحقق معاك.", "en": "During the week, use a familiar device and network and complete any method you have."}, fail: {"ar": "لو التغيير مش منك، غيّر كلمة السر من جهاز داخل واراجع الأجهزة.", "en": "If the change was not yours, change the password from a signed-in device and review devices."} },
      ],
      avoid: [{"ar": "ما تعملش محاولات كل شوية — مش هتسرّع الأسبوع.", "en": "Do not retry constantly; it will not shorten the week."}, {"ar": "ما تحذفش معلومات الاسترداد القديمة قبل ما الجديدة تشتغل.", "en": "Do not remove the old recovery info before the new one works."}],
      success: {"ar": "بعد الأسبوع، الاسترداد بيقبل معلوماتك الجديدة.", "en": "After the week, recovery accepts your new info."}
    },
    account_not_found: {
      src: ["https://support.google.com/accounts/answer/7682439", "https://support.google.com/accounts/answer/6236295"],
      why: {"ar": "جوجل مش لاقية حساب بالمدخل ده: يا الإيميل أو الرقم مش هو، يا الحساب اتحذف.", "en": "Google cannot find an account with this entry: either the address or number is wrong, or the account was deleted."},
      steps: [
        { d: "both", t: {"ar": "اتأكد من الإيميل أو الرقم حرف بحرف، وجرب التاني لو عندك الاتنين.", "en": "Check the address or number character by character, and try the other one."}, fail: {"ar": "لو لسه، استخدم استرجاع اسم المستخدم — محتاج رقم أو إيميل استرداد والاسم الكامل.", "en": "If it still fails, use username recovery; it needs a recovery phone or email and the full name."} },
        { d: "both", t: {"ar": "لو الحساب اتحذف قريب، جرّب استرداد حساب محذوف.", "en": "If the account was deleted recently, try deleted-account recovery."}, fail: {"ar": "لو مش راجع، يبقى الحساب خلص فعلاً.", "en": "If it does not come back, the account is gone."} },
      ],
      avoid: [{"ar": "ما تعملش حساب جديد بنفس الإيميل وانت لسه بتحاول — بيزوّد اللبس.", "en": "Do not create a new account on the same address while you are still trying; it adds confusion."}],
      success: {"ar": "جوجل بتقبل المدخل وبتكمّل لكلمة السر.", "en": "Google accepts the entry and moves on to the password."}
    },
    hacked: {
      src: ["https://support.google.com/accounts/answer/6294825", "https://support.google.com/accounts/answer/7682439"],
      why: {"ar": "في نشاط مش بتاعك على الحساب: معلومات أو أجهزة اتغيرت. جوجل بتقول ابدأ باسترداد الحساب، وبعدها راجع النشاط وأمّن الحساب.", "en": "There is activity on the account that is not yours: info or devices changed. Google says start with recovery, then review activity and secure the account."},
      steps: [
        { d: "both", t: {"ar": "لو مش قادر تدخل، ابدأ استرداد الحساب من accounts.google.com/signin/recovery.", "en": "If you cannot get in, start recovery at accounts.google.com/signin/recovery."}, fail: {"ar": "لو مش عارف اسم المستخدم، استرجعه الأول من صفحة استرجاع اسم المستخدم.", "en": "If you do not know the username, recover it first."} },
        { d: "both", t: {"ar": "بعد الدخول: myaccount.google.com/security → «أحداث أمان حديثة» → راجع، ولو في حاجة مش بتاعتك اختار «لأ، مش أنا».", "en": "Once in: myaccount.google.com/security → recent security events → review, and answer \"No, it wasn’t me\" to anything foreign."}, fail: {"ar": "لو مفيش حدث غريب، راجع «أجهزتك» واشيل أي جهاز مش عارفه.", "en": "If no event looks foreign, review your devices and remove any you do not know."} },
        { d: "both", t: {"ar": "غيّر كلمة السر، وشغّل التحقق بخطوتين، وراجع إيميل ورقم الاسترداد.", "en": "Change the password, turn on 2-Step Verification, and review the recovery email and phone."}, fail: {"ar": "لو حد غيّرهم، ارجع للاسترداد تاني.", "en": "If someone changed them, go back through recovery."} },
        { d: "both", t: {"ar": "راجع Gmail (الفلاتر والفورواردنج)، وChrome (الإضافات)، وDrive — وشيل اللي مش بتاعك.", "en": "Review Gmail filters and forwarding, Chrome extensions, and Drive, and remove anything that is not yours."}, fail: {"ar": "لو في حاجة مالية، اتصل بالبنك فورًا.", "en": "If money is involved, contact the bank immediately."} },
      ],
      avoid: [{"ar": "ما تسيبش التحقق بخطوتين مقفول بعد ما ترجع الحساب.", "en": "Do not leave 2-Step Verification off once you are back in."}, {"ar": "ما تدّيش كود لأي حد بيقول إنه من جوجل.", "en": "Do not give a code to anyone claiming to be Google."}],
      success: {"ar": "مفيش أحداث أمان جديدة مش بتاعتك، والأجهزة كلها معروفة، والتحقق بخطوتين شغال.", "en": "No new foreign security events, all devices are known, and 2-Step Verification is on."}
    },
    lost_2sv: {
      src: ["https://support.google.com/accounts/answer/185834", "https://support.google.com/accounts/answer/1187538"],
      why: {"ar": "الخطوة التانية مش متاحة: تليفون ضاع أو رقم اتغير. جوجل بتحتاج دليل تاني إنك صاحب الحساب.", "en": "The second step is unavailable: the phone is lost or the number changed. Google needs other proof that you own the account."},
      steps: [
        { d: "both", t: {"ar": "جرّب البدائل اللي جوجل نفسها بتذكرها: تليفون تاني داخل على الحساب، رقم تاني في إعدادات التحقق، كود احتياطي، مفتاح أمان، أو passkey على جهاز تاني.", "en": "Try the backups Google lists: another signed-in phone, another number in 2-Step settings, a backup code, a security key, or a passkey on another device."}, fail: {"ar": "لو مفيش ولا واحد، الخطوة الجاية استرداد.", "en": "If none exists, the next step is recovery."} },
        { d: "both", t: {"ar": "لو معاك كود احتياطي، استخدمه في شاشة الدخول: «جرّب طريقة أخرى» → «استخدام كود احتياطي».", "en": "If you have a backup code, use it at sign-in: \"Try another way\" → \"Use a backup code\"."}, fail: {"ar": "كل كود بيتستخدم مرة واحدة؛ لو خلصوا، جوجل بتسمح تعمل أكواد جديدة بعد الدخول.", "en": "Each code works once; once they run out Google lets you generate new ones after signing in."} },
        { d: "both", t: {"ar": "لو عندك جهاز متعلّم عليه «متسألش تاني على الجهاز ده»، ادخل منه وامسح الجهاز الضايع.", "en": "If a device is marked \"don’t ask again on this computer\", sign in there and remove the lost device."}, fail: {"ar": "لو مش فاكر، كمّل استرداد الحساب.", "en": "If not, continue with account recovery."} },
        { d: "both", t: {"ar": "ابدأ استرداد الحساب؛ جوجل بتقول ممكن ياخد من ٣ لـ ٥ أيام عمل لما التحقق بخطوتين شغال.", "en": "Start recovery; Google says it can take 3 to 5 business days when 2-Step Verification is on."}, fail: {"ar": "لو اتأخر، استنى وما تعملش طلبات متكررة.", "en": "If it runs late, wait rather than filing repeated requests."} },
      ],
      avoid: [{"ar": "ما تحاولش تسجّل رقم جديد قبل ما تدخل — جوجل ما بتقبلش ده كإثبات.", "en": "Do not try to register a new number before signing in; Google does not accept that as proof."}, {"ar": "ما تشتريش «خدمة استرداد» — جوجل بتقول إنها ما بتشتغلش معاهم.", "en": "Do not buy a recovery service; Google says it works with none."}],
      success: {"ar": "بتعدي الخطوة التانية وبتوصل لإعدادات الأمان تضيف وسيلة جديدة.", "en": "You pass the second step and reach security settings to add a new method."}
    },
    passkey_lost: {
      src: ["https://support.google.com/accounts/answer/185834"],
      why: {"ar": "الـ passkey محفوظ على الجهاز نفسه، فلما اتعمله فورمات أو اتغيّر، الـ passkey راح معاه.", "en": "A passkey lives on the device itself, so formatting or replacing the device took the passkey with it."},
      steps: [
        { d: "both", t: {"ar": "اضغط «جرّب طريقة أخرى» في شاشة الدخول — ده بيرجّعك لاختيارات تانية.", "en": "Choose \"Try another way\" on the sign-in screen to get back to the other options."}, fail: {"ar": "لو مش ظاهر، كمّل للخطوة اللي بعدها.", "en": "If it is not shown, go on to the next step."} },
        { d: "both", t: {"ar": "لو عندك passkey على جهاز تاني، أو مفتاح أمان، أو كود احتياطي — استخدمه.", "en": "If you have a passkey on another device, a security key, or a backup code, use it."}, fail: {"ar": "لو مفيش، الخطوة الجاية استرداد الحساب.", "en": "If none, the next step is account recovery."} },
        { d: "both", t: {"ar": "بعد ما تدخل: myaccount.google.com/security → امسح الـ passkey القديم واعمل واحد جديد على الجهاز الجديد.", "en": "Once in: myaccount.google.com/security → remove the old passkey and create a new one on the new device."}, fail: {"ar": "لو الجهاز الجديد مش بيدعم passkey، استخدم مفتاح أمان أو كود احتياطي.", "en": "If the new device does not support passkeys, use a security key or backup codes."} },
        { d: "both", t: {"ar": "جوجل بتقول لازم شاشة القفل تكون مفعّلة على الجهاز عشان الـ passkey يشتغل، و«تخطي كلمة السر» يكون مفتوح في الإعدادات.", "en": "Google says the device screen lock must be on for a passkey to work, and \"skip password when possible\" must be enabled in settings."}, fail: {"ar": "لو الشاشة من غير قفل، الـ passkey مش هيشتغل عليه.", "en": "With no screen lock, the passkey will not work on that device."} },
      ],
      avoid: [{"ar": "ما تعملش فورمات لجهاز تاني فيه passkey قبل ما تضيف وسيلة تانية.", "en": "Do not reset another device holding a passkey before adding a second method."}, {"ar": "الـ passkey ما بيترجعش بعد الفورمات — لازم واحد جديد.", "en": "A passkey does not come back after a reset; a new one has to be created."}],
      success: {"ar": "بتدخل، والـ passkey الجديد شغال على الجهاز الجديد.", "en": "You get in and the new passkey works on the new device."}
    },
    prompt_unreachable: {
      src: ["https://support.google.com/accounts/answer/185834"],
      why: {"ar": "جوجل باعتة إشعار «اضغط نعم» على التليفون، والتليفون مش موصول بالنت أو الحساب مش مفتوح عليه.", "en": "Google sent a \"tap Yes\" prompt to the phone, but the phone is offline or the account is not open on it."},
      steps: [
        { d: "phone", t: {"ar": "وصّل التليفون بالنت، وافتح حساب جوجل عليه، واضغط «إعادة الإرسال».", "en": "Connect the phone to the internet, open the Google account on it, and tap resend."}, fail: {"ar": "لو لسه مش واصل، اضغط «جرّب طريقة أخرى» واستخدم كود أو كود احتياطي.", "en": "If it still does not arrive, choose \"Try another way\" and use a code or a backup code."} },
        { d: "both", t: {"ar": "لو التليفون ضاع أو اتسرق، سجّل خروج منه من جهاز تاني وغيّر كلمة السر.", "en": "If the phone is lost or stolen, sign it out from another device and change the password."}, fail: {"ar": "لو مش قادر تدخل، ابدأ استرداد الحساب.", "en": "If you cannot get in, start account recovery."} },
      ],
      avoid: [{"ar": "ما تضغطش «جرّب طريقة أخرى» كتير لو مش محتاج — جوجل بتقلل الإشعارات بعدها.", "en": "Do not use \"Try another way\" repeatedly without need; Google then offers prompts less often."}, {"ar": "ما تحاولش من شبكة النت بتاعة الشغل لو بيحجب الإشعارات.", "en": "Do not rely on a network that blocks notifications, such as some work networks."}],
      success: {"ar": "الإشعار بيوصل، وبتضغط «نعم»، وبتدخل.", "en": "The prompt arrives, you tap Yes, and you are in."}
    },
    sign_in_chooser: {
      src: ["https://support.google.com/accounts/answer/185834", "https://support.google.com/accounts/answer/7682439"],
      why: {"ar": "جوجل بتسألك تختار وسيلة تحقق من كذا واحدة. دي شاشة اختيار، مش رسالة خطأ.", "en": "Google is asking you to pick one of several verification methods. This is a choice screen, not an error."},
      steps: [
        { d: "both", t: {"ar": "اختار الوسيلة اللي معاك دلوقتي: إشعار على التليفون، كود، مفتاح أمان، أو كود احتياطي.", "en": "Pick the method you actually have right now: a prompt on the phone, a code, a security key, or a backup code."}, fail: {"ar": "لو واحدة مش شغالة، جرّب اللي بعدها من نفس الشاشة.", "en": "If one does not work, try the next one on the same screen."} },
        { d: "both", t: {"ar": "لو كلهم مش شغالين، اضغط «جرّب طريقة أخرى» لحد آخر خيار، وبعدها استرداد.", "en": "If none works, use \"Try another way\" to the last option, then recovery."}, fail: {"ar": "لو مفيش خيار خالص، صوّر الشاشة وارجع للأداة.", "en": "If there is no option at all, photograph the screen and return to the tool."} },
      ],
      avoid: [{"ar": "ما تختارش وسيلة مش معاك أمل إنها تشتغل — كل محاولة فاشلة بتتسجل.", "en": "Do not pick a method you know you cannot complete; failed attempts are recorded."}],
      success: {"ar": "بتعدي الشاشة وبتدخل الحساب.", "en": "You pass the screen and get into the account."}
    },
    factor_available: {
      src: ["https://support.google.com/accounts/answer/185834"],
      why: {"ar": "في وسيلة دخول متاحة على الحساب فعلاً — المشكلة إنك مش مستخدمها.", "en": "A way into the account does exist; the problem is that you are not using it."},
      steps: [
        { d: "both", t: {"ar": "بص على قايمة الوسايل اللي في الشاشة، واختار واحدة انت متأكد إنها معاك.", "en": "Read the methods listed on the screen and pick one you are sure you have."}, fail: {"ar": "لو مش معاك، شوف البدائل اللي جوجل بتذكرها في التحقق بخطوتين.", "en": "If you do not have it, check the backups Google lists for 2-Step Verification."} },
        { d: "both", t: {"ar": "بعد ما تدخل، ضيف وسيلة تانية انت مش هتضيعها.", "en": "Once in, add a second method you will not lose."}, fail: {"ar": "لو الإعدادات مقفولة، يبقى الحساب تابع لشغل أو مدرسة.", "en": "If the settings are locked, the account belongs to a work or school."} },
      ],
      avoid: [{"ar": "ما تعتمدش على رقم واحد بس.", "en": "Do not rely on a single number."}],
      success: {"ar": "بتدخل، والحساب بقى فيه أكتر من وسيلة.", "en": "You get in, and the account now has more than one method."}
    },
    no_method: {
      src: ["https://support.google.com/accounts/answer/7682439", "https://support.google.com/accounts/answer/7299973", "https://support.google.com/accounts/answer/40695"],
      why: {"ar": "مفيش وسيلة تحقق شغالة، ومفيش زرار بيتخطى الخطوة دي. جوجل بتقول الاسترداد هو الطريق.", "en": "No verification method works and nothing skips the step. Google says recovery is the route."},
      steps: [
        { d: "both", t: {"ar": "اضغط «جرّب طريقة أخرى» لو ظاهر، وشوف آخر خيار في القايمة.", "en": "Choose \"Try another way\" if it is shown and look at the last option."}, fail: {"ar": "لو مفيش، الخطوة الجاية استرداد الحساب.", "en": "If there is none, the next step is account recovery."} },
        { d: "both", t: {"ar": "ابدأ الاسترداد من جهاز وشبكة معتادين، وجاوب أكبر عدد من الأسئلة.", "en": "Start recovery from a familiar device and network, answering as many questions as you can."}, fail: {"ar": "لو رجعت رسالة «مش قادرة تتأكد»، استنى وجرب تاني — مفيش حد للمحاولات.", "en": "If it says it could not verify you, wait and retry; there is no attempt limit."} },
        { d: "both", t: {"ar": "لو الحساب معطّل، الطريق مش الاسترداد — استخدم استئناف التعطيل.", "en": "If the account is disabled, recovery is not the route; use the appeal."}, fail: {"ar": "لو الاستئناف مرفوض، جوجل بتقول بعض المخالفات بتقبل استئناف تاني.", "en": "If an appeal is refused, Google says some violations allow a second appeal."} },
      ],
      avoid: [{"ar": "ما تدفعش لحد بيوعدك بالاسترداد.", "en": "Do not pay anyone promising recovery."}, {"ar": "ما تعملش حساب جديد بنفس الإيميل وانت لسه بتحاول.", "en": "Do not create a new account on the same address while still trying."}],
      success: {"ar": "بتوصل لشاشة كلمة سر جديدة أو لرسالة إن الحساب رجع.", "en": "You reach a new-password screen or a message that the account is back."}
    },
    no_security_key: {
      src: ["https://support.google.com/accounts/answer/6103523", "https://support.google.com/accounts/answer/185834"],
      why: {"ar": "الحساب بيطلب مفتاح أمان ومفيش ولا مفتاح مسجّل عليه، فمفيش حاجة تتخطى الخطوة دي.", "en": "The account asks for a security key and none is registered, so nothing skips the step."},
      steps: [
        { d: "computer", t: {"ar": "من جهاز لسه داخل عليه: myaccount.google.com/security → «التحقق بخطوتين» → ضيف مفتاح أمان جديد.", "en": "From a device still signed in: myaccount.google.com/security → 2-Step Verification → add a new security key."}, fail: {"ar": "لو مفيش جهاز داخل، الطريق استرداد الحساب.", "en": "With no signed-in device, the route is account recovery."} },
        { d: "both", t: {"ar": "خد بالك: جوجل بتقول المفتاح الجديد ممكن يحتاج لحد ٧ أيام قبل ما يشتغل في الدخول.", "en": "Note: Google says a newly added key can take up to 7 days before it works at sign-in."}, fail: {"ar": "لو مستعجل، استخدم وسيلة تانية (كود أو إشعار) في الوقت ده.", "en": "If you are in a hurry, use another method such as a code or prompt meanwhile."} },
        { d: "both", t: {"ar": "ضيف وسيلة تانية غير المفتاح عشان ما تتقفلش تاني.", "en": "Add a second method besides the key so this does not happen again."}, fail: {"ar": "لو مش لاقي الإعداد، دوّر على «التحقق بخطوتين» جوه myaccount.google.com/security.", "en": "If you cannot find the setting, look for 2-Step Verification inside myaccount.google.com/security."} },
      ],
      avoid: [{"ar": "ما تعتمدش على مفتاح واحد بس.", "en": "Do not depend on a single key."}, {"ar": "ما تشتريش مفتاح من مكان مش موثوق — جوجل بتحذّر من مفاتيح مشبوهة وبتعطّلها.", "en": "Do not buy a key from an untrusted seller; Google warns about and disables suspicious keys."}],
      success: {"ar": "المفتاح بيترد في شاشة الدخول، أو بتدخل بوسيلة تانية مسجّلة.", "en": "The key responds at sign-in, or you get in with another registered method."}
    },
    deleted_recent: {
      src: ["https://support.google.com/accounts/answer/6236295", "https://support.google.com/accounts/answer/7682439"],
      why: {"ar": "الحساب اتحذف قريب، وجوجل بتقول ممكن يترجع لو الفترة قصيرة.", "en": "The account was deleted recently, and Google says it may be recoverable if it was not long ago."},
      steps: [
        { d: "both", t: {"ar": "افتح استرداد الحساب وجاوب الأسئلة زي أي استرداد.", "en": "Open account recovery and answer the questions as usual."}, fail: {"ar": "لو مش راضي، جرّب من جهاز بتدخل منه عادة.", "en": "If it will not proceed, try from a device you normally use."} },
        { d: "both", t: {"ar": "لو رجع، اعمل كلمة سر جديدة مش مستخدمة قبل كده على الحساب.", "en": "If it comes back, set a password you have never used on it."}, fail: {"ar": "لو مش راجع، جوجل بتقول فكّر في حساب بديل.", "en": "If it does not come back, Google suggests a replacement account."} },
      ],
      avoid: [{"ar": "ما تحاولش تسجّل نفس الإيميل من جديد قبل ما تخلص محاولات الاسترداد.", "en": "Do not register the same address again before you finish recovery attempts."}, {"ar": "الحساب غير المستخدم سنتين جوجل بتحتفظ بحقها تحذفه، فالحساب القديم ممكن يكون خلص.", "en": "Google reserves the right to delete accounts inactive for two years, so an old one may be gone."}],
      success: {"ar": "الحساب بيرجع ببياناته.", "en": "The account returns with its data."}
    },
    deleted_old: {
      src: ["https://support.google.com/accounts/answer/6236295"],
      why: {"ar": "الحساب محذوف من فترة. جوجل بتقول لو الحساب اتحذف من وقت طويل ممكن مايتسردش.", "en": "The account was deleted a while ago. Google says an account deleted long ago may not be recoverable."},
      steps: [
        { d: "both", t: {"ar": "جرّب استرداد حساب محذوف — لو الفترة طويلة النتيجة غالبًا إنه مش راجع.", "en": "Try deleted-account recovery; over a long gap the answer is usually that it cannot be recovered."}, fail: {"ar": "لو مش راجع، ما فيش طريق تاني من جوجل.", "en": "If it does not come back, there is no other route from Google."} },
        { d: "both", t: {"ar": "لو محتاج بياناتك، جرّب تنزيلها من الخدمات اللي لسه بتسمح بالدخول.", "en": "If you need the data, try downloading it from services that still allow access."}, fail: {"ar": "لو مفيش، مفيش بديل رسمي.", "en": "If there is none, there is no official alternative."} },
      ],
      avoid: [{"ar": "ما تدفعش لحد بيقول إنه بيرجّع حسابات محذوفة — مفيش خدمة زي دي عند جوجل.", "en": "Do not pay anyone claiming to restore deleted accounts; Google has no such service."}],
      success: {"ar": "الحساب بيرجع، أو بتتأكد إنه خلص وتعمل حساب جديد.", "en": "Either it returns, or you know it is gone and can start a new one."}
    },
    disabled_unknown: {
      src: ["https://support.google.com/accounts/answer/40695"],
      why: {"ar": "جوجل عطّلت الحساب. الشاشة بتقول السبب؛ ولو السبب مش واضح، الاستئناف هو الطريق الرسمي.", "en": "Google has disabled the account. The screen states the reason; if it is unclear, the appeal is the official route."},
      steps: [
        { d: "both", t: {"ar": "سجّل الدخول من متصفح، واقرا سبب التعطيل اللي بيظهر.", "en": "Sign in from a browser and read the reason shown."}, fail: {"ar": "لو مفيش سبب واضح، كمّل للاستئناف.", "en": "If no reason appears, go on to the appeal."} },
        { d: "both", t: {"ar": "اضغط «ابدأ الاستئناف» واتبع التعليمات.", "en": "Choose \"Start appeal\" and follow the instructions."}, fail: {"ar": "لو الاستئناف مش مقبول، الحساب بيفضل مقفول وممكن يتحذف بعد فترة.", "en": "If the appeal is not approved, the account stays closed and may be deleted later."} },
        { d: "both", t: {"ar": "لو محتاج بياناتك، جرّب تنزيلها — بعض أنواع التعطيل بتمنع التنزيل.", "en": "If you need your data, try downloading it; some disablements block downloads."}, fail: {"ar": "لو ممنوع، مفيش طريق تاني.", "en": "If it is blocked, there is no other route."} },
      ],
      avoid: [{"ar": "ما تعملش استئنافات كتير من غير معلومات جديدة — بعض المخالفات بتقبل استئنافين بالكتير.", "en": "Do not file many appeals with nothing new; some violations allow at most two."}, {"ar": "ما تعملش حساب جديد بسرعة عشان تلف على التعطيل.", "en": "Do not rush a new account to get around the disablement."}],
      success: {"ar": "الحساب بيرجع، أو بتوصلك رسالة القرار.", "en": "The account returns, or you receive the decision."}
    },
    disabled_policy: {
      src: ["https://support.google.com/accounts/answer/40695"],
      why: {"ar": "جوجل بتقول الحساب اتوقف بسبب مخالفة سياسات، والاستئناف هو الطريق.", "en": "Google says the account was stopped for a policy violation, and the appeal is the route."},
      steps: [
        { d: "both", t: {"ar": "سجّل الدخول من متصفح وشوف نص المخالفة.", "en": "Sign in from a browser and read the violation text."}, fail: {"ar": "لو مش ظاهر، ابدأ الاستئناف على طول.", "en": "If it is not shown, start the appeal directly."} },
        { d: "both", t: {"ar": "قدّم استئناف واحد بمعلومات حقيقية ومحددة.", "en": "File one appeal with true, specific information."}, fail: {"ar": "بعض المخالفات بتقبل استئناف تاني — والشاشة بتقولك لو ده ينطبق.", "en": "Some violations allow a second appeal, and the screen tells you when that applies."} },
      ],
      avoid: [{"ar": "ما تحاولش تلف على القرار بحساب تاني بنفس المحتوى.", "en": "Do not try to get around the decision with another account and the same content."}],
      success: {"ar": "الحساب بيرجع، أو بتوصلك رسالة قرار نهائي.", "en": "The account returns, or you get a final decision."}
    },
    age: {
      src: ["https://support.google.com/accounts/answer/1333913"],
      why: {"ar": "جوجل عندها سبب تعتقد إنك أصغر من سن إدارة الحساب في بلدك، فبتطلب تأكيد السن أو إشراف من ولي أمر.", "en": "Google has reason to think you are under the age to manage the account in your country, so it asks for age verification or parental supervision."},
      steps: [
        { d: "both", t: {"ar": "عندك ١٤ يوم: يا تظبط إشراف من ولي أمر، يا تأكد إنك في السن.", "en": "You have 14 days: set up supervision by a parent, or verify your age."}, fail: {"ar": "لو عدّوا الـ ١٤ يوم، الحساب بيتعطّل وبيتمسح بعد ٣٠ يوم.", "en": "If the 14 days pass, the account is disabled and deleted after 30 days."} },
        { d: "phone", t: {"ar": "لتأكيد السن: صوّر بطاقة رسمية أو استخدم كارت — الكارت بيتعمل عليه طلب تحقق مؤقت مش خصم.", "en": "To verify age: photograph an official ID or use a card; the card gets a temporary authorisation, not a charge."}, fail: {"ar": "لو الطريقة مش متاحة في بلدك، جرّب طريقة تانية بتظهرلك.", "en": "If that method is unavailable in your country, use another one shown to you."} },
        { d: "both", t: {"ar": "خلال الـ ١٤ يوم تقدر تنزّل بياناتك من الحساب.", "en": "During the 14 days you can download your account data."}, fail: {"ar": "لو الحساب اتعطّل، بعض الخدمات لسه بتسمح بالتنزيل.", "en": "If the account is disabled, some services still allow a download."} },
      ],
      avoid: [{"ar": "ما تغيّرش تاريخ الميلاد بعد ما تأكدت — ممكن يطلب تأكيد تاني.", "en": "Do not change the birthdate after verifying; a second verification may be required."}, {"ar": "الإشراف مش بينفع على حساب Brand — لازم تحوّله أو تغيّر مديره الأول.", "en": "Supervision cannot be set up for a Brand Account; change its manager first."}],
      success: {"ar": "الحساب بيفضل شغال، وإشعار الإشراف أو التأكيد بيروح.", "en": "The account stays active and the supervision or verification notice clears."}
    },
    workspace: {
      src: ["https://support.google.com/accounts/answer/7682439"],
      why: {"ar": "الحساب تابع لشغل أو مدرسة أو مجموعة، والمسؤول هو اللي بيتحكم في الاسترداد والإعدادات.", "en": "The account belongs to a work, school, or group, and its administrator controls recovery and settings."},
      steps: [
        { d: "both", t: {"ar": "كلّم مسؤول الـ IT عندكم — جوجل بتقول خطوات الاسترداد العادية ممكن ما تشتغلش للحسابات دي.", "en": "Contact your IT administrator; Google says the ordinary recovery steps may not work for these accounts."}, fail: {"ar": "لو مفيش رد، جرّب الاسترداد العادي كحل أخير.", "en": "If there is no answer, try ordinary recovery as a last resort."} },
        { d: "both", t: {"ar": "اطلب من المسؤول reset لكلمة السر أو يفك التعطيل من لوحة الإدارة.", "en": "Ask the administrator to reset the password or lift the suspension from the admin console."}, fail: {"ar": "لو الحساب اتقفل نهائيًا، اطلب منه تنزيل بياناتك.", "en": "If the account is closed for good, ask them to export your data."} },
      ],
      avoid: [{"ar": "ما تحاولش تغيّر إعدادات الأمان بنفسك — المسؤول بيمنعها في الغالب.", "en": "Do not try to change security settings yourself; the administrator usually blocks it."}],
      success: {"ar": "بتدخل بكلمة السر اللي المسؤول عملها.", "en": "You get in with the password the administrator set."}
    },
  };
  window.GRA_GUIDES = G;
})();
