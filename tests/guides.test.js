/* The deep explanation behind every state: present, complete, sourced, Egyptian.
   Run: node tests/guides.test.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'status.html'), 'utf8');

const sandbox = { console, Date };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/state-guides.js'), 'utf8'), sandbox);
const G = sandbox.window.GRA_GUIDES;
if (!G) { console.error('FAIL: GRA_GUIDES did not load'); process.exit(1); }

/* Only pages whose content we have actually read are allowed as sources. */
const VERIFIED = new Set([
  'https://support.google.com/accounts/answer/7682439',
  'https://support.google.com/accounts/answer/7299973',
  'https://support.google.com/accounts/answer/185834',
  'https://support.google.com/accounts/answer/6103523',
  'https://support.google.com/accounts/answer/40695',
  'https://support.google.com/accounts/answer/6236295',
  'https://support.google.com/accounts/answer/1333913',
  'https://support.google.com/accounts/answer/1187538',
  'https://support.google.com/accounts/answer/6294825',
  'https://support.google.com/accounts/answer/9412469'
]);

/* The states the card can actually show. */
const stateBlock = html.slice(html.indexOf('var STATES = {'));
const STATES = new Set((stateBlock.match(/\n    [a-z_0-9]+: \{/g) || []).map(s => s.trim().replace(': {', '')));

let pass = 0, fail = 0;
function check(name, fn) {
  const problems = [];
  try { fn(problems); } catch (e) { problems.push('threw ' + e.message); }
  if (problems.length) { fail++; console.log('FAIL  ' + name + '\n      ' + problems.join('\n      ')); }
  else { pass++; console.log('ok    ' + name); }
}

check('every state the card can show has a guide', function (p) {
  STATES.forEach(function (s) { if (!G[s]) p.push('no guide for ' + s); });
  Object.keys(G).forEach(function (s) { if (!STATES.has(s)) p.push('guide for an unknown state: ' + s); });
});

check('every guide carries all five parts', function (p) {
  Object.keys(G).forEach(function (k) {
    const g = G[k];
    ['ar', 'en'].forEach(function (l) {
      if (!g.why || !g.why[l] || g.why[l].length < 20) p.push(k + ': why.' + l + ' missing or too short');
      if (!g.success || !g.success[l] || g.success[l].length < 10) p.push(k + ': success.' + l + ' missing');
    });
    if (!Array.isArray(g.steps) || g.steps.length < 2) p.push(k + ': fewer than two steps');
    (g.steps || []).forEach(function (s, i) {
      if (['both', 'phone', 'computer'].indexOf(s.d) < 0) p.push(k + ' step ' + (i + 1) + ': bad device "' + s.d + '"');
      ['ar', 'en'].forEach(function (l) {
        if (!s.t || !s.t[l] || s.t[l].length < 8) p.push(k + ' step ' + (i + 1) + ': text.' + l + ' missing');
        if (!s.fail || !s.fail[l] || s.fail[l].length < 8) p.push(k + ' step ' + (i + 1) + ': fail.' + l + ' missing');
      });
    });
    if (!Array.isArray(g.avoid) || !g.avoid.length) p.push(k + ': no "what not to do"');
    (g.avoid || []).forEach(function (a, i) {
      ['ar', 'en'].forEach(function (l) { if (!a[l] || a[l].length < 8) p.push(k + ' avoid ' + (i + 1) + ': ' + l + ' missing'); });
    });
  });
});

check('every source is a page we have read, and every guide cites one', function (p) {
  Object.keys(G).forEach(function (k) {
    const src = G[k].src || [];
    if (!src.length) { p.push(k + ': no source'); return; }
    src.forEach(function (u) { if (!VERIFIED.has(u)) p.push(k + ': unverified source ' + u); });
  });
});

check('the guide copy is Egyptian colloquial, not MSA', function (p) {
  const msa = ['يمكنك', 'إذا كنت', 'اذا كنت', 'بإمكانك', 'بامكانك', 'يرجى', 'يُرجى', 'تعذّر', 'لا يمكن',
    'الخاص بك', 'سيتم', 'لم يتم', 'عليك أن', 'يتعيّن', 'يتعين', 'قم بـ', 'بشكل', 'حيث أن', 'يجب أن'];
  const flat = JSON.stringify(G);
  msa.forEach(function (w) { if (flat.indexOf(w) >= 0) p.push('MSA in the guide copy: ' + w); });
});

check('the page loads the guide file before it renders a card', function (p) {
  const at = html.indexOf('assets/state-guides.js');
  if (at < 0) { p.push('state-guides.js is not loaded'); return; }
  const sig = html.indexOf('assets/screen-signatures.js');
  if (sig >= 0 && at > sig) p.push('state-guides.js loads after the matcher');
  if (html.indexOf("document.getElementById('stateGuide')") < 0) p.push('nothing renders the guide');
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
