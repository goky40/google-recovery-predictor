#!/usr/bin/env node
/* Build status-preview.html: status.html with its two local scripts inlined,
   so a single raw file renders on its own (htmlpreview / offline / phone).
   Run: node scripts/build-preview.js */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'status.html'), 'utf8');

['assets/rules.js', 'assets/engine.js'].forEach(function (rel) {
  const tag = '<script src="' + rel + '"></script>';
  const code = fs.readFileSync(path.join(root, rel), 'utf8');
  if (html.indexOf(tag) === -1) throw new Error('missing tag: ' + tag);
  html = html.replace(tag, '<script>\n' + code + '\n</script>');
});

html = html.replace(
  '<title>حالة حساب Google — اكتب اللي بيحصلك</title>',
  '<title>حالة حساب Google — اكتب اللي بيحصلك (نسخة ملف واحد)</title>'
);

fs.writeFileSync(path.join(root, 'status-preview.html'), html);
console.log('status-preview.html written: ' + Buffer.byteLength(html, 'utf8') + ' bytes');
