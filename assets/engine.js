(function(){
  const R=window.GRA_RULES;
  const source=(id)=>R.rules.find(x=>x.id===id);
  const isOldDevice=v=>String(v||'').endsWith('_old');
  function daysBetween(a,b){if(!a||!b)return null;return Math.floor((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000)}
  function datePlus(date,days){if(!date)return null;const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
  function buildRoutes(c){const routes=[],notes=[],warnings=[];const factors=new Set(c.factors||[]);const add=(id,title,detail,rank='recommended')=>routes.push({id,title,detail,rank});
    if(c.accountType==='workspace'){warnings.push('Workspace / school accounts may follow administrator-managed recovery rules. Contact the organization administrator.');add('admin','Organization administrator','Use the organization’s administrator recovery process.','first');return {routes,notes,warnings};}
    if(c.status==='deleted'||c.problem==='deleted'){
      add('deleted','Recently deleted account recovery','Try the official recovery flow promptly. Google does not publish a guaranteed universal recovery window.','first');warnings.push('If deletion was due to age disablement, also check the separate age timeline.');return {routes,notes,warnings};}
    if(c.status==='disabled'||c.problem==='age'||c.disableReason==='age'){
      if(c.disableReason==='age'||c.problem==='age'){
        const ageMin=R.ageMinimums[c.country];
        if(ageMin)notes.push(`Country minimum age used by this ruleset: ${ageMin}+ (${c.country}).`);
        else notes.push('The account-associated country is unknown; confirm it before applying a numeric age threshold.');
        if(c.ageMethod&&c.ageMethod!=='unknown')notes.push(`Age verification method shown: ${c.ageMethod}. Use only the method displayed inside the signed-in Google account flow; never email identity documents.`);
        if(c.ageOutcome==='rejected')warnings.push('Age verification was rejected. Review the exact rejection instructions and any alternative method Google presents; the site cannot adjudicate identity documents.');
        if(c.ageOutcome==='accepted')notes.push('Age verification is marked accepted. Check account re-enablement separately; age verification does not itself bypass password or 2-Step Verification.');
        if(c.age==='under_min'||(c.accountType==='child'&&c.age!=='adult')||(typeof c.ageYears==='number'&&c.ageYears<ageMin)){if(c.familyStatus==='parent_unavailable')add('family','Recover the parent account first','The parent account is unavailable; recover that Google Account before attempting parent-managed supervision.','first');else if(c.familyStatus==='family_removed')add('family','Check child-account recovery options','The family group was removed. This does not prove the child account is unrecoverable; follow Google’s child-account recovery instructions.','first');else add('family','Parent / Family Link supervision','If below the applicable minimum, follow Google’s parent-supervision route.','first');}
        else if(c.age==='unknown')add('age-assess','Confirm age eligibility first','Check the minimum age for the account-associated country. If eligible, use the age-verification method Google presents; if below the threshold, use parent supervision.','first');
        else add('age-id','Verify age using the method Google presents','Government ID, credit card or other methods may appear depending on account and region.','first');
        add('age-status','Check account re-enable status','After age verification or supervision, check the sign-in status separately.');
      } else if(c.disableReason==='policy') add('appeal','Review the disabled-account appeal path','Follow the appeal option shown by Google; do not assume account recovery overrides policy disablement.','first');
      else add('recovery','Account recovery / security review','Use the exact reason and instructions shown on the disabled-account page.','first');
      return {routes,notes,warnings};
    }
    if(c.accountType==='child'&&c.age==='under_min'&&c.status!=='disabled'&&c.status!=='deleted'){if(c.familyStatus==='parent_unavailable')add('family','Recover the parent account first','Recover the parent account before continuing with parent-managed child account recovery.','first');else if(c.familyStatus==='family_removed')add('family','Child-account recovery options','Check Google’s child-account recovery instructions; family-group removal alone does not establish permanent loss.','first');else add('family','Parent-managed child account recovery','For a child below the applicable country age, check the parent-managed Family Link route and Google’s child-account password recovery instructions.','first');}
    if(c.status==='compromised'||c.problem==='hacked'||c.problem==='compromised'){
      add('hacked','Compromised-account recovery','Use Google’s hacked-account recovery route; review security alerts and changed recovery methods.','first');
      if(factors.has('phone')||factors.has('email'))add('previous','Previously registered recovery method','Check whether the old recovery email or phone is still offered or receives Google’s security notice.');
    }
    if(c.session==='yes')add('session','Existing signed-in device','Check the device already signed in to Google; it may offer Google Prompt or account security access.','first');
    if(factors.has('prompt'))add('prompt','Google Prompt','Use the already signed-in device if Google offers the prompt.');
    if(factors.has('passkey'))add('passkey','Passkey','Use the device or password manager where the passkey is actually accessible; screen lock and sync availability matter.');
    if(factors.has('phone'))add('phone','Recovery / 2-Step Verification phone','Use the registered number if Google offers it. A recently changed number may not be effective immediately.');
    if(factors.has('email'))add('email','Recovery email','Use the recovery address if Google presents it. Recent changes may have a 7-day transition period.');
    if(factors.has('backup'))add('backup','Backup code','Use a previously saved unused backup code. Never share it with this site.');
    if(factors.has('security_key'))add('security_key','Hardware security key','Use a key already registered to the account; Advanced Protection can restrict alternatives.');
    if(factors.has('authenticator'))add('authenticator','Authenticator code','Use the authenticator instance that still contains the account entry and current time-based codes.');
    if(factors.has('trusted_computer'))add('trusted_computer','Previously trusted computer','A computer previously marked not to ask for a second step may help, if that trusted state still applies.');
    if(factors.has('recovery_contact'))add('recovery_contact','Recovery contact','Only usable if configured before lockout and its invitation/activation waiting periods have completed.');
    if(c.selfie==='yes'&&c.advanced!=='yes'&&c.accountType!=='child'&&c.accountType!=='workspace')add('selfie','Preconfigured recovery selfie video','Only if already configured before lockout and Google offers it for this account/region.');
    if(c.problem==='2sv'||c.problem==='both'||c.problem==='password'||c.problem==='other'||routes.length===0)add('recovery','Google Account Recovery','Answer as accurately as possible; try a familiar device, browser and usual location. Google says wrong guesses do not end eligibility and attempts are not capped.','fallback');
    if(c.location==='different')notes.push('Different country: treat as a possible unfamiliar sign-in signal, not an automatic block.');
    if(c.network==='vpn')notes.push('VPN/proxy: Google does not publish a universal VPN ban for recovery. If practical, use a familiar normal connection and avoid rapid environment changes.');
    if(c.browser==='private')notes.push('Private/incognito mode may not retain the usual browser session/cookies. Prefer the regular profile previously used, if available.');
    if(c.device&&!isOldDevice(c.device)&&c.lastSuccessful==='never')notes.push('This device is new to the account. A familiar device is recommended when available, but a new device is not automatically rejected.');
    if(c.attemptCount&&c.attemptCount!=='0'&&c.attemptCount!=='unknown')notes.push('Attempt count alone does not trigger a calculated lockout: Google states there is no limit to account-recovery attempts. Record any specific displayed restriction separately.');
    if(c.lastError==='too_many')warnings.push('A “too many attempts / try later” message is recorded. No official universal cooldown duration is published; use a deadline shown by Google if present. Community waiting suggestions are anecdotal only.');
    if(c.lastError==='could_not_verify')notes.push('Google says you can try again after “couldn’t verify”; improve accuracy and use a familiar setup.');
    return {routes,notes,warnings};
  }
  function analyze(c,now=new Date()){
    const out=buildRoutes(c),timers=[],alerts=[];const ageMin=R.ageMinimums[c.country]||null;
    if(c.accountType==='personal'&&ageMin)out.notes.unshift(`Age threshold in the selected country: ${ageMin}+; verify the account’s country association and local policy.`);
    if(c.disableReason==='age'||c.problem==='age'){
      if(c.birthdateDate){const disableBy=datePlus(c.birthdateDate,14);timers.push({label:'Age verification / supervision deadline',date:datePlus(c.birthdateDate,14),type:'official',detail:'14-day grace period from the date of birth entry/update, according to Google’s age page.'});if(c.disabledDate){timers.push({label:'Account information deletion point',date:datePlus(c.disabledDate,30),type:'official',detail:'30 days after disablement if not resolved; not a guarantee that account recovery is possible after deletion.'});}}
      else alerts.push('Enter the date Google says the birthdate was entered/updated to calculate the 14-day period.');
      if(c.disabledDate&&!c.birthdateDate)timers.push({label:'30-day post-disablement point',date:datePlus(c.disabledDate,30),type:'official',detail:'Google says account information is deleted after 30 days of disablement if unresolved.'});
    }
    if(c.deletedDate)alerts.push('A deletion date is recorded. Google does not promise a fixed number of days for recovery; try the official deleted-account recovery promptly.');
    if(c.problem==='2sv'||c.problem==='both'){const range='3–5 business days from the recovery request';timers.push({label:'Possible 2-Step Verification review',range,type:'official-estimate',detail:'Google says this can take 3–5 business days when no other second step is available. Not a guaranteed timer; the site does not convert it to a calendar deadline because business-day calendars and the actual review start may vary.'});}
    if(c.recoveryPhoneChanged)timers.push({label:'New recovery phone activation',date:c.recoveryPhoneChangedDate?datePlus(c.recoveryPhoneChangedDate,7):null,range:c.recoveryPhoneChangedDate?null:'Up to 7 days',type:'official',detail:'Changes to a recovery phone may take up to 7 days to take effect; Google may also send codes to previous recovery info for 7 days.'});
    if(c.recoveryContactInviteDate)timers.push({label:'Recovery contact invitation deadline',date:datePlus(c.recoveryContactInviteDate,7),type:'official',detail:'The invitation remains valid for 7 days.'});
    if(c.recoveryContactAcceptedDate)timers.push({label:'Recovery contact usable after',date:datePlus(c.recoveryContactAcceptedDate,7),type:'official',detail:'A further 7-day waiting period applies after acceptance.'});
    if(c.suspiciousMethodDate)timers.push({label:'Suspicious sign-in method confirmation window',date:datePlus(c.suspiciousMethodDate,30),type:'official',detail:'Google says you have 30 days from the warning notification to confirm the method; otherwise it may be deleted.'});
    if(c.holdUntil){const d=new Date(c.holdUntil);timers.push({label:'Google security hold deadline',date:d.toLocaleString(),type:d>now?'active-hold':'deadline-passed',detail:d>now?'Follow the displayed Google deadline; do not infer a different wait.':'The entered hold deadline has passed; retry only according to Google’s current screen.'});}
    if(c.methodUntil){const d=new Date(c.methodUntil);timers.push({label:'Verification method re-enable time',date:d.toLocaleString(),type:d>now?'active-hold':'deadline-passed',detail:'Use the exact re-enable time shown by Google.'});}
    if(c.accountType==='child'||c.familyStatus==='supervised'||c.familyStatus==='parent_unavailable'||c.familyStatus==='family_removed'||c.familyStatus==='wants_stop'){
      const m=R.ageMinimums[c.country];
      if(c.age==='under_min')alerts.push(m?`Below the ${m}+ country threshold: use the parent/supervision path. Family-group removal does not by itself prove the account is unrecoverable.`:'Age is marked below the country minimum, but the account-associated country is unknown; confirm it before using a numeric threshold.');
      if(c.age==='at_min'&&c.familyStatus==='wants_stop')alerts.push('Reaching the minimum account-management age and stopping supervision are separate. Under-18 users may need parent approval to stop supervision.');
      if(c.familyStatus==='family_removed')alerts.push('Family group removal alone does not prove the child account is permanently unrecoverable; check the current account status and Google’s child-account recovery route.');
      if(c.familyCountry==='different')alerts.push('Family group country mismatch: check Google family-group eligibility; do not assume it can be fixed by account recovery.');
    }
    if(c.lastError==='security_hold'&&!c.holdUntil)alerts.push('Security Hold reported but no end time entered. Google says delays can be hours to days; exact duration depends on risk factors.');
    if(c.status==='deleted'&&c.deletedDate){const inactiveDays=daysBetween(c.deletedDate,now.toISOString().slice(0,10));if(inactiveDays!==null&&inactiveDays>30)alerts.push('Deletion is older than 30 days. This does not prove unrecoverable; Google only says older deleted accounts may not be recoverable.');}
    return {routes:out.routes,notes:out.notes,warnings:out.warnings,timers,alerts,ageMinimum:ageMin,confidence:out.routes.length?'rule-based / conditional':'insufficient information',createdAt:now.toISOString(),caseSnapshot:c};
  }
  function simulate(base,delta){const c=JSON.parse(JSON.stringify(base));if(delta.device==='familiar'){c.device='android_old';c.lastSuccessful='recent';c.browser='usual';}if(delta.device==='new'){c.device='windows_new';c.lastSuccessful='never';c.browser='new';}if(delta.network&&delta.network!=='keep')c.network=delta.network;if(delta.factor&&delta.factor!=='none'){c.factors=[...(c.factors||[]),delta.factor];}if(delta.hold==='clear'){c.holdUntil=null;if(c.lastError==='security_hold')c.lastError='none';}if(delta.hold==='active'&&!c.holdUntil)c.lastError='security_hold';return {before:analyze(base),after:analyze(c),simulatedCase:c};}
  window.GRA_ENGINE={analyze,simulate,buildRoutes};
})();